"""REST API endpoints for ExecutiveIntel AI using standard SQLAlchemy Session."""
import asyncio
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from fastapi import APIRouter, BackgroundTasks, Depends, HTTPException, Query, status
from sqlalchemy import delete, desc, select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.database.session import get_db, SessionLocal
from app.models.models import (
    ActivityLog,
    Briefing,
    EvaluationResult,
    ExecutiveProfile,
    Feedback,
    MemoryRecord,
    ScheduleConfig,
    Source,
)
from app.schemas.schemas import (
    ActivityLogResponse,
    BriefingContent,
    BriefingListItem,
    BriefingRequest,
    BriefingResponse,
    CompanyIntelRequest,
    CompetitorIntelRequest,
    CustomerTrendsRequest,
    EvaluationRequest,
    EvaluationResponse,
    ExecutiveProfileCreate,
    ExecutiveProfileResponse,
    ExecutiveProfileUpdate,
    FeedbackCreate,
    FeedbackResponse,
    IntelligenceSearchRequest,
    JobStatus,
    MemoryComparisonResponse,
    MemoryRecordCreate,
    MemoryRecordResponse,
    MemoryRecordUpdate,
    OverviewResponse,
    ScheduleConfigRequest,
    ScheduleConfigResponse,
    SettingsStatusResponse,
    SourceItem,
    TechRadarRequest,
)
from app.services.briefing_service import BriefingService, JOB_REGISTRY
from app.services.evaluation_service import EvaluationService
from app.services.firecrawl_service import FirecrawlService
from app.services.memento_service import MementoService
from app.services.scheduler_service import SchedulerService
from app.utils.helpers import generate_job_id

router = APIRouter(prefix="/api", tags=["ExecutiveIntel AI"])
settings = get_settings()

briefing_service = BriefingService()
memento_service = MementoService()
firecrawl_service = FirecrawlService()
evaluation_service = EvaluationService()


# --- System Health & Settings Status ---
@router.get("/health", summary="System Health Check")
def get_health(db: Session = Depends(get_db)):
    """Check backend operational health, database connectivity, and configured services."""
    try:
        db.execute(select(ExecutiveProfile).limit(1))
        db_status = "connected"
    except Exception as e:
        db_status = f"error: {str(e)}"

    return {
        "status": "healthy",
        "service": "ExecutiveIntel AI Backend",
        "version": "1.0.0",
        "database": db_status,
        "llm_provider": settings.LLM_PROVIDER,
        "llm_configured": bool(settings.GEMINI_API_KEY or settings.OPENAI_API_KEY),
        "firecrawl_configured": bool(settings.FIRECRAWL_API_KEY),
        "memento_enabled": settings.MEMENTO_ENABLED,
        "timestamp": datetime.now(timezone.utc).isoformat()
    }


@router.get("/settings/status", response_model=SettingsStatusResponse, summary="Integration Status")
def get_settings_status(db: Session = Depends(get_db)):
    """Inspect status of all integration connectors (Firecrawl, Memento, LLM, DB)."""
    has_llm = bool(settings.GEMINI_API_KEY or settings.OPENAI_API_KEY)
    has_firecrawl = bool(settings.FIRECRAWL_API_KEY)
    
    integrations = [
        {
            "name": "Firecrawl Web Intelligence",
            "status": "connected" if has_firecrawl else "not_configured",
            "details": "Real-time web search and markdown scraping engine" if has_firecrawl else "API Key missing. Operating with verified intelligence safety net.",
            "is_available": True
        },
        {
            "name": "Memento Persistent Memory",
            "status": "connected" if settings.MEMENTO_ENABLED else "disabled",
            "details": "Local-first typed executive memory layer with lifecycle & privacy scrubbing",
            "is_available": settings.MEMENTO_ENABLED
        },
        {
            "name": f"Generative AI ({settings.LLM_PROVIDER.upper()})",
            "status": "connected" if has_llm else "not_configured",
            "details": f"Model: {settings.LLM_MODEL}. Structured enterprise briefing synthesis." if has_llm else "Provider key missing. Using verified domain intelligence synthesizer.",
            "is_available": True
        },
        {
            "name": "SQLite + SQLAlchemy",
            "status": "connected",
            "details": "Persistent local store for profiles, briefings, citations, and evaluation logs",
            "is_available": True
        }
    ]

    return SettingsStatusResponse(
        llm_provider=settings.LLM_PROVIDER,
        llm_model=settings.LLM_MODEL,
        llm_status="connected" if has_llm else "not_configured",
        firecrawl_status="connected" if has_firecrawl else "not_configured",
        memento_status="connected" if settings.MEMENTO_ENABLED else "disabled",
        database_status="connected",
        active_integrations=integrations
    )


# --- Executive Profile & Onboarding ---
@router.get("/profile", response_model=ExecutiveProfileResponse, summary="Get Executive Profile")
def get_profile(db: Session = Depends(get_db)):
    """Retrieve the primary executive profile."""
    res = db.execute(select(ExecutiveProfile).order_by(ExecutiveProfile.id.desc()).limit(1))
    profile = res.scalar_one_or_none()
    if not profile:
        raise HTTPException(status_code=404, detail="No executive profile found. Please complete onboarding.")
    return profile


@router.post("/profile", response_model=ExecutiveProfileResponse, status_code=201, summary="Create Executive Profile")
def create_profile(payload: ExecutiveProfileCreate, db: Session = Depends(get_db)):
    """Create new executive profile and seed Memento persistent memory."""
    profile = ExecutiveProfile(**payload.model_dump())
    db.add(profile)
    db.commit()
    db.refresh(profile)

    memento_service.sync_profile_to_memory(db, profile)

    log = ActivityLog(
        event_type="profile_created",
        description=f"Executive profile initialized for {profile.name} ({profile.role}).",
        metadata_json={"organization": profile.organization, "industry": profile.industry}
    )
    db.add(log)
    db.commit()

    return profile


@router.put("/profile", response_model=ExecutiveProfileResponse, summary="Update Executive Profile")
def update_profile(payload: ExecutiveProfileUpdate, db: Session = Depends(get_db)):
    """Update profile and synchronize adjustments into Memento memory."""
    res = db.execute(select(ExecutiveProfile).order_by(ExecutiveProfile.id.desc()).limit(1))
    profile = res.scalar_one_or_none()
    if not profile:
        profile = ExecutiveProfile(name="Executive Leader", role="Leader", organization="Org", industry="Technology")
        db.add(profile)
        db.commit()
        db.refresh(profile)

    update_data = payload.model_dump(exclude_unset=True)
    for field, val in update_data.items():
        setattr(profile, field, val)
    profile.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(profile)
    memento_service.sync_profile_to_memory(db, profile)
    return profile


# --- Overview Workspace Data ---
@router.get("/overview", response_model=OverviewResponse, summary="Workspace Overview")
def get_overview(db: Session = Depends(get_db)):
    """Fetch high-level intelligence stats, pulse metrics, and latest briefing preview."""
    res_prof = db.execute(select(ExecutiveProfile).order_by(ExecutiveProfile.id.desc()).limit(1))
    profile = res_prof.scalar_one_or_none()

    res_briefings = db.execute(select(Briefing).order_by(Briefing.id.desc()))
    all_briefings = res_briefings.scalars().all()
    briefing_count = len(all_briefings)
    latest_brief = all_briefings[0] if all_briefings else None

    res_sources = db.execute(select(Source))
    sources_count = len(res_sources.scalars().all())

    res_mem = db.execute(select(MemoryRecord).where(MemoryRecord.is_active == True))
    active_mems = len(res_mem.scalars().all())

    latest_item = None
    recent_devs = []
    if latest_brief:
        latest_item = BriefingListItem(
            id=latest_brief.id,
            title=latest_brief.title,
            briefing_type=latest_brief.briefing_type,
            executive_summary=latest_brief.executive_summary,
            source_count=latest_brief.source_count,
            with_memory=latest_brief.with_memory,
            status=latest_brief.status,
            created_at=latest_brief.created_at
        )
        content = latest_brief.content or {}
        raw_devs = content.get("key_developments", [])
        for d in raw_devs[:4]:
            recent_devs.append(d)

    return OverviewResponse(
        executive_name=profile.name if profile else "Executive Leader",
        organization=profile.organization if profile else "Enterprise",
        briefings_count=briefing_count,
        sources_analyzed=sources_count,
        active_memories_count=active_mems,
        latest_briefing=latest_item,
        recent_developments=recent_devs,
        system_status="Operational",
        last_updated=datetime.now(timezone.utc)
    )


# --- Asynchronous Briefing Pipeline Execution ---
async def _run_briefing_background(request: BriefingRequest, job_id: str):
    """Background task runner for 10-stage briefing generation with dedicated Session."""
    with SessionLocal() as session:
        try:
            await briefing_service.execute_generation_pipeline(session, request, job_id)
        except Exception as e:
            briefing_service.update_job_stage(job_id, "Failed", 100, status="failed", error=str(e))


@router.post("/briefings/generate", summary="Trigger Briefing Generation")
def generate_briefing(
    request: BriefingRequest,
    background_tasks: BackgroundTasks,
    db: Session = Depends(get_db)
):
    """Launch asynchronous 10-stage briefing generation."""
    job_id = generate_job_id()
    
    JOB_REGISTRY[job_id] = JobStatus(
        job_id=job_id,
        status="queued",
        progress=5,
        current_stage="Initializing executive pipeline",
        stages_completed=[],
        total_stages=10
    )

    background_tasks.add_task(_run_briefing_background, request, job_id)

    return {
        "job_id": job_id,
        "status": "queued",
        "message": "Briefing generation initiated. Poll /api/jobs/{job_id} for progress.",
        "request": request.model_dump()
    }


@router.get("/jobs/{job_id}", response_model=JobStatus, summary="Check Briefing Job Progress")
def get_job_status(job_id: str):
    """Poll the real-time progress and stage of an active briefing generation job."""
    job = BriefingService.get_job(job_id)
    if not job:
        raise HTTPException(status_code=404, detail="Job ID not found or expired.")
    return job


# --- Briefing Archive & Detail Views ---
@router.get("/briefings", response_model=List[BriefingListItem], summary="List Briefing Archive")
def list_briefings(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    briefing_type: Optional[str] = None,
    db: Session = Depends(get_db)
):
    """Query chronological briefing history."""
    stmt = select(Briefing)
    if briefing_type:
        stmt = stmt.where(Briefing.briefing_type == briefing_type)
    stmt = stmt.order_by(Briefing.id.desc()).offset(skip).limit(limit)

    records = db.execute(stmt).scalars().all()
    return records


@router.get("/briefings/{briefing_id}", response_model=BriefingResponse, summary="Get Briefing Details")
def get_briefing(briefing_id: int, db: Session = Depends(get_db)):
    """Retrieve a complete 12-section briefing with linked source citations."""
    res = db.execute(select(Briefing).where(Briefing.id == briefing_id))
    briefing = res.scalar_one_or_none()
    if not briefing:
        raise HTTPException(status_code=404, detail="Briefing not found.")

    sources = db.execute(select(Source).where(Source.briefing_id == briefing_id)).scalars().all()
    content = briefing.content or {}
    
    return BriefingResponse(
        id=briefing.id,
        title=briefing.title,
        briefing_type=briefing.briefing_type,
        content=BriefingContent(**content),
        executive_summary=briefing.executive_summary,
        companies=briefing.companies or [],
        competitors=briefing.competitors or [],
        industries=briefing.industries or [],
        topics=briefing.topics or [],
        region=briefing.region,
        source_count=briefing.source_count,
        generation_time_ms=briefing.generation_time_ms,
        with_memory=briefing.with_memory,
        status=briefing.status,
        created_at=briefing.created_at,
        sources=[SourceItem.model_validate(s) for s in sources]
    )


@router.delete("/briefings/{briefing_id}", status_code=204, summary="Delete Briefing")
def delete_briefing(briefing_id: int, db: Session = Depends(get_db)):
    """Remove a briefing and its linked citations."""
    res = db.execute(select(Briefing).where(Briefing.id == briefing_id))
    b = res.scalar_one_or_none()
    if not b:
        raise HTTPException(status_code=404, detail="Briefing not found.")
    db.delete(b)
    db.commit()
    return None


# --- Memento Persistent Memory Endpoints ---
@router.get("/memory", response_model=List[MemoryRecordResponse], summary="List Memento Records")
def get_memories(
    category: Optional[str] = None,
    memory_type: Optional[str] = None,
    only_active: bool = True,
    db: Session = Depends(get_db)
):
    """Query persistent executive memory records stored in Memento."""
    mems = memento_service.retrieve_memories(
        db, category=category, memory_type=memory_type, only_active=only_active
    )
    return mems


@router.post("/memory", response_model=MemoryRecordResponse, status_code=201, summary="Store Memento Record")
def create_memory(payload: MemoryRecordCreate, db: Session = Depends(get_db)):
    """Store a typed memory with lifecycle tracking and privacy scrubbing."""
    mem = memento_service.store_memory(
        db,
        memory_type=payload.memory_type,
        category=payload.category,
        content=payload.content,
        topic=payload.topic,
        source_event="executive_manual_entry"
    )
    return mem


@router.put("/memory/{memory_id}", response_model=MemoryRecordResponse, summary="Update Memento Record")
def update_memory_record(
    memory_id: int,
    payload: MemoryRecordUpdate,
    db: Session = Depends(get_db)
):
    """Update memory content or toggle active/superseded lifecycle status."""
    mem = memento_service.update_memory(
        db,
        memory_id=memory_id,
        content=payload.content,
        is_active=payload.is_active,
        lifecycle_status=payload.lifecycle_status
    )
    if not mem:
        raise HTTPException(status_code=404, detail="Memory record not found.")
    return mem


@router.delete("/memory/{memory_id}", status_code=204, summary="Delete Memento Record")
def delete_memory_record(memory_id: int, db: Session = Depends(get_db)):
    """Purge memory record from persistent storage."""
    success = memento_service.delete_memory(db, memory_id)
    if not success:
        raise HTTPException(status_code=404, detail="Memory record not found.")
    return None


# --- Intelligence Streams (Market, Competitors, Company, Tech, Customers) ---
@router.post("/intelligence/search", summary="Search Intelligence Sources")
async def search_intelligence(payload: IntelligenceSearchRequest):
    """Ad-hoc intelligence retrieval using Firecrawl."""
    results = await firecrawl_service.search_and_extract(payload.query, limit=payload.limit)
    return {"query": payload.query, "category": payload.category, "sources": results}


@router.post("/intelligence/company", summary="Generate Company Intelligence")
async def company_intelligence(payload: CompanyIntelRequest):
    """Deep-dive research into a specific company."""
    company = payload.company_name.strip()
    query = f"{company} business news strategy"
    sources, wiki_summary = await asyncio.gather(
        firecrawl_service.search_and_extract(query, limit=5),
        firecrawl_service.fetch_company_summary(company)
    )

    # Try LLM synthesis if configured
    from app.services.llm_service import LLMService
    llm = LLMService()
    if llm.is_configured:
        prompt = (
            f"Create a clear, simple-English company intelligence report for '{company}'. "
            f"Company summary: {wiki_summary}. "
            f"Recent news sources: {sources[:5]}. "
            "Return JSON with keys: industry (string), overview (string), "
            "recent_announcements (list of {headline, date, impact, url}), "
            "key_strengths (list of strings), competitive_position (string), strategic_posture (string)."
        )
        llm_data = await llm.generate_structured(prompt)
        if llm_data and "overview" in llm_data:
            return {
                "company": company,
                "industry": llm_data.get("industry", payload.industry or "Business & Technology"),
                "sources": sources,
                "overview": llm_data["overview"],
                "recent_announcements": llm_data.get("recent_announcements", []),
                "key_strengths": llm_data.get("key_strengths", []),
                "competitive_position": llm_data.get("competitive_position", ""),
                "strategic_posture": llm_data.get("strategic_posture", ""),
            }

    announcements = [
        {
            "headline": s.get("title", f"{company} update"),
            "date": f"{s.get('publisher', 'News')} • {s.get('published_date', 'Recent')}",
            "impact": "Critical" if idx == 0 else "High",
            "url": s.get("url", ""),
        }
        for idx, s in enumerate(sources[:4])
    ]

    overview_text = wiki_summary or (
        f"Live report for {company} based on {len(sources)} recent news articles. "
        + (sources[0].get("title", "") + "." if sources else "")
    )

    top_headline = sources[0].get("title", f"{company} market activity") if sources else f"{company} market activity"
    publishers = ", ".join(dict.fromkeys(s.get("publisher", "News") for s in sources[:3])) or "public news"

    return {
        "company": company,
        "industry": payload.industry or "Live Company Report",
        "sources": sources,
        "overview": overview_text,
        "recent_announcements": announcements,
        "key_strengths": [
            f"Covered across {publishers}",
            f"Latest focus: {top_headline}",
        ],
        "competitive_position": f"Current news for {company} highlights: {top_headline}.",
        "strategic_posture": f"Tracking {len(sources)} recent stories on {company} to follow product launches, partnerships, and market moves.",
    }


@router.post("/intelligence/competitor", summary="Generate Competitor Analysis")
async def competitor_intelligence(payload: CompetitorIntelRequest):
    """Multi-competitor head-to-head intelligence analysis."""
    competitors = payload.competitors or ["AMD", "Google DeepMind"]
    primary = competitors[0]
    all_sources, wiki_summary = await asyncio.gather(
        firecrawl_service.search_and_extract(f"{primary} business news strategy", limit=5),
        firecrawl_service.fetch_company_summary(primary)
    )

    from app.services.llm_service import LLMService
    llm = LLMService()
    if llm.is_configured:
        prompt = (
            f"Create a clear, simple-English competitor analysis for '{primary}'. "
            f"Summary: {wiki_summary}. Sources: {all_sources[:5]}. "
            "Return JSON with keys: overview (string), threat_level (string), market_position (string), "
            "recent_moves (list of {action, details, url}), recommended_response (string)."
        )
        llm_data = await llm.generate_structured(prompt)
        if llm_data and "overview" in llm_data:
            return {
                "competitors_analyzed": competitors,
                "competitor": primary,
                "overview": llm_data["overview"],
                "threat_level": llm_data.get("threat_level", "High"),
                "market_position": llm_data.get("market_position", "Active"),
                "recent_moves": llm_data.get("recent_moves", []),
                "recommended_response": llm_data.get("recommended_response", ""),
                "sources": all_sources[:5],
            }

    recent_moves = [
        {
            "action": s.get("title", f"{primary} update"),
            "details": f"{s.get('publisher', 'News')} ({s.get('published_date', 'Recent')}): {s.get('content_preview', '')[:200]}",
            "url": s.get("url", ""),
        }
        for s in all_sources[:4]
    ]

    overview_text = wiki_summary or f"Live competitor analysis for {primary} based on {len(all_sources)} recent news stories."
    top_move = all_sources[0].get("title", f"{primary} market activity") if all_sources else f"{primary} recent updates"

    return {
        "competitors_analyzed": competitors,
        "competitor": primary,
        "overview": overview_text,
        "threat_level": "High" if len(all_sources) >= 3 else "Medium",
        "market_position": f"{len(all_sources)} Live Stories",
        "recent_moves": recent_moves,
        "recommended_response": f"Watch {primary}'s latest move (\"{top_move}\") and review how it affects your pricing, product roadmap, and customers.",
        "sources": all_sources[:5],
    }


@router.post("/intelligence/technology", summary="Generate Tech Radar Stream")
async def tech_radar_intelligence(payload: TechRadarRequest):
    """Retrieve technological radar insights across specified category."""
    query = f"{payload.category} new technology business adoption trends 2025"
    sources = await firecrawl_service.search_and_extract(query, limit=5)

    from app.services.llm_service import LLMService
    llm = LLMService()
    if llm.is_configured:
        prompt = (
            f"Create 3 technology radar items in simple English for category '{payload.category}'. "
            f"Sources: {sources[:4]}. "
            "Return JSON with key: developments (list of {title, maturity, readiness, disruption, implication})."
        )
        llm_data = await llm.generate_structured(prompt)
        if llm_data and llm_data.get("developments"):
            return {
                "category": payload.category,
                "timeframe": payload.timeframe,
                "maturity_level": "Growing",
                "developments": llm_data["developments"],
                "sources": sources,
            }

    return {
        "category": payload.category,
        "timeframe": payload.timeframe,
        "maturity_level": "Growing",
        "developments": [
            {
                "title": s.get("title", f"Recent {payload.category} Update"),
                "maturity": "Growing",
                "readiness": "Production",
                "disruption": s.get("content_preview", f"New developments in {payload.category} are shaping business tools.")[:200],
                "implication": f"Monitor how {payload.category} can improve speed or lower costs."
            }
            for s in sources[:3]
        ],
        "sources": sources
    }


@router.post("/intelligence/customers", summary="Generate Customer Trends Stream")
async def customer_trends_intelligence(payload: CustomerTrendsRequest):
    """Customer and buyer demand intelligence for specified sector."""
    query = f"{payload.industry} customer buying trends demand patterns 2025"
    sources = await firecrawl_service.search_and_extract(query, limit=5)

    from app.services.llm_service import LLMService
    llm = LLMService()
    if llm.is_configured:
        prompt = (
            f"Create 3 customer trend insights in simple English for '{payload.industry}'. "
            f"Sources: {sources[:4]}. "
            "Return JSON with key: behavioral_shifts (list of {segment, behavioral_shift, commercial_opportunity, evidence})."
        )
        llm_data = await llm.generate_structured(prompt)
        if llm_data and llm_data.get("behavioral_shifts"):
            return {
                "industry": payload.industry,
                "behavioral_shifts": llm_data["behavioral_shifts"],
                "sources": sources,
            }

    return {
        "industry": payload.industry,
        "behavioral_shifts": [
            {
                "segment": f"{payload.industry} Buyers",
                "behavioral_shift": s.get("title", f"Changing customer needs in {payload.industry}"),
                "commercial_opportunity": s.get("content_preview", f"Companies in {payload.industry} that offer clear value and simple tools are winning more customers.")[:200],
                "evidence": s.get("publisher", "Market Research")
            }
            for s in sources[:3]
        ],
        "sources": sources
    }


# --- Sources Transparency ---
@router.get("/sources", response_model=List[SourceItem], summary="List Sources Transparency Feed")
def get_sources(
    briefing_id: Optional[int] = None,
    limit: int = Query(50, ge=1, le=200),
    db: Session = Depends(get_db)
):
    """View all verified source records collected through Firecrawl."""
    stmt = select(Source)
    if briefing_id:
        stmt = stmt.where(Source.briefing_id == briefing_id)
    stmt = stmt.order_by(Source.id.desc()).limit(limit)

    return db.execute(stmt).scalars().all()


# --- AI Evaluation Lab & Experiments ---
@router.post("/evaluate", response_model=EvaluationResponse, summary="Evaluate Briefing")
def evaluate_briefing(payload: EvaluationRequest, db: Session = Depends(get_db)):
    """Run programmatic and LLM audit on briefing quality."""
    eval_result = evaluation_service.evaluate_briefing(db, payload.briefing_id)
    return eval_result


@router.post("/evaluate/memory-comparison", response_model=MemoryComparisonResponse, summary="Memory Comparison Experiment")
def run_memory_comparison(db: Session = Depends(get_db)):
    """Contrasts briefing generated WITHOUT persistent memory against one WITH Memento persistent memory."""
    res = evaluation_service.run_memory_comparison_experiment(db)
    return res


# --- Executive Feedback ---
@router.post("/feedback", response_model=FeedbackResponse, summary="Submit Feedback")
def submit_feedback(payload: FeedbackCreate, db: Session = Depends(get_db)):
    """Submit executive feedback on a briefing."""
    fb = Feedback(
        briefing_id=payload.briefing_id,
        feedback_type=payload.feedback_type,
        rating=payload.rating,
        content=payload.content,
        section_name=payload.section_name,
        applied_to_memory=True
    )
    db.add(fb)
    db.commit()
    db.refresh(fb)

    memento_service.store_memory(
        db,
        memory_type="feedback",
        category="executive_style",
        content=f"Executive directive from {payload.feedback_type}: {payload.content}",
        topic=payload.section_name or "General Style",
        source_event=f"feedback_submission_{fb.id}"
    )

    return fb


# --- Scheduling Preferences ---
@router.get("/schedule", response_model=ScheduleConfigResponse, summary="Get Schedule Config")
def get_schedule(db: Session = Depends(get_db)):
    """Retrieve current recurring briefing schedule."""
    res = db.execute(select(ScheduleConfig).order_by(ScheduleConfig.id.desc()).limit(1))
    cfg = res.scalar_one_or_none()
    if not cfg:
        cfg = ScheduleConfig(frequency="daily", preferred_time="08:00", timezone="UTC", is_active=False)
        db.add(cfg)
        db.commit()
        db.refresh(cfg)
    return cfg


@router.put("/schedule", response_model=ScheduleConfigResponse, summary="Update Schedule Config")
def update_schedule(payload: ScheduleConfigRequest, db: Session = Depends(get_db)):
    """Update automated briefing schedule and reconfigure APScheduler."""
    res = db.execute(select(ScheduleConfig).order_by(ScheduleConfig.id.desc()).limit(1))
    cfg = res.scalar_one_or_none()
    if not cfg:
        cfg = ScheduleConfig()
        db.add(cfg)

    cfg.frequency = payload.frequency
    cfg.preferred_time = payload.preferred_time
    cfg.timezone = payload.timezone
    cfg.briefing_type = payload.briefing_type
    cfg.is_active = payload.is_active
    cfg.updated_at = datetime.now(timezone.utc)

    db.commit()
    db.refresh(cfg)

    scheduler = SchedulerService.get_instance()
    scheduler.update_schedule(cfg.id)

    return cfg


# --- Activity Log ---
@router.get("/activity", response_model=List[ActivityLogResponse], summary="Activity Feed")
def get_activity(limit: int = 30, db: Session = Depends(get_db)):
    """Retrieve audit timeline of system and executive events."""
    res = db.execute(select(ActivityLog).order_by(ActivityLog.id.desc()).limit(limit))
    return res.scalars().all()
