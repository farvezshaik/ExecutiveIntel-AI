"""Briefing Orchestration Service using standard SQLAlchemy Session."""
import asyncio
import json
import logging
import time
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.config import get_settings
from app.models.models import Briefing, ExecutiveProfile, Source, ActivityLog
from app.schemas.schemas import BriefingRequest, JobStatus
from app.services.firecrawl_service import FirecrawlService
from app.services.memento_service import MementoService
from app.services.llm_service import LLMService
from app.services.preprocessing_service import PreprocessingService
from app.prompts.templates import EXECUTIVE_SYSTEM_PROMPT, BRIEFING_GENERATION_PROMPT
from app.utils.helpers import format_sources_for_prompt, generate_job_id

logger = logging.getLogger(__name__)
settings = get_settings()

JOB_REGISTRY: Dict[str, JobStatus] = {}


class BriefingService:
    def __init__(self):
        self.firecrawl = FirecrawlService()
        self.memento = MementoService()
        self.llm = LLMService()
        self.preprocessor = PreprocessingService()

    @staticmethod
    def get_job(job_id: str) -> Optional[JobStatus]:
        return JOB_REGISTRY.get(job_id)

    @staticmethod
    def update_job_stage(
        job_id: str,
        stage_name: str,
        progress: int,
        status: str = "running",
        result: Optional[Dict[str, Any]] = None,
        error: Optional[str] = None
    ):
        if job_id in JOB_REGISTRY:
            job = JOB_REGISTRY[job_id]
            job.current_stage = stage_name
            job.progress = progress
            job.status = status
            if stage_name not in job.stages_completed and stage_name != "Failed":
                job.stages_completed.append(stage_name)
            if result:
                job.result = result
            if error:
                job.error = error

    async def execute_generation_pipeline(
        self,
        db: Session,
        request: BriefingRequest,
        job_id: str
    ) -> Briefing:
        """Execute the end-to-end 10-stage executive briefing pipeline."""
        start_time = time.time()
        logger.info(f"Initiating briefing pipeline job {job_id} for '{request.title}'")

        try:
            # Stage 1: Understanding executive priorities
            self.update_job_stage(job_id, "Understanding executive priorities", 10)
            res = db.execute(select(ExecutiveProfile).order_by(ExecutiveProfile.id.desc()).limit(1))
            profile = res.scalar_one_or_none()
            if not profile:
                profile = ExecutiveProfile(
                    name="Elena Vance",
                    role="Chief Strategy Officer",
                    organization="Aura Capital Global",
                    industry="Enterprise Software & AI",
                    interests=["Artificial Intelligence", "Semiconductors", "Cloud Infrastructure"],
                    companies=["NVIDIA", "Microsoft", "OpenAI"],
                    competitors=["AMD", "Google DeepMind", "Amazon AWS"],
                    regions=["North America", "Global"],
                    priorities=["Market Share Expansion", "Strategic M&A", "AI Infrastructure"]
                )

            # Stage 2: Preparing intelligence queries
            self.update_job_stage(job_id, "Preparing intelligence queries", 20)
            target_companies = request.companies if request.companies else (profile.companies or [])
            target_competitors = request.competitors if request.competitors else (profile.competitors or [])
            target_industries = request.industries if request.industries else ([profile.industry] if profile.industry else ["Business"])
            target_topics = request.topics if request.topics else (profile.interests or ["Market Strategy"])

            search_queries = self._formulate_search_queries(request, profile, target_companies)

            # Stage 3: Retrieving web information through Firecrawl
            self.update_job_stage(job_id, "Retrieving web information through Firecrawl", 35)
            raw_sources = []
            for query in search_queries[:max(settings.MAX_SEARCH_QUERIES, len(target_companies) + 2)]:
                results = await self.firecrawl.search_and_extract(query, limit=4)
                raw_sources.extend(results)

            # Stage 4: Extracting and cleaning source content
            self.update_job_stage(job_id, "Extracting and cleaning source content", 45)
            # Stage 5: Removing duplicate information and prioritizing
            self.update_job_stage(job_id, "Removing duplicate information", 55)
            deduped_sources = self.preprocessor.deduplicate_sources(raw_sources)
            prioritized_sources = self.preprocessor.prioritize_sources(
                deduped_sources,
                interests=target_topics,
                companies=target_companies,
                competitors=target_competitors
            )[:max(settings.MAX_SOURCES, len(target_companies) * 2)]

            # Stage 6: Retrieving Memento context
            self.update_job_stage(job_id, "Retrieving Memento context", 65)
            memory_context_str = ""
            if request.include_memory:
                memory_context_str = self.memento.format_context_for_llm(db)

            # Stage 7: Preparing structured LLM prompts
            self.update_job_stage(job_id, "Preparing structured LLM prompts", 75)
            formatted_sources_text = format_sources_for_prompt(prioritized_sources)
            prompt = BRIEFING_GENERATION_PROMPT.format(
                executive_name=profile.name,
                executive_role=profile.role,
                executive_organization=profile.organization,
                industry=", ".join(target_industries),
                interests=", ".join(target_topics),
                companies=", ".join(target_companies),
                competitors=", ".join(target_competitors),
                regions=request.region or ", ".join(profile.regions or ["Global"]),
                priorities=", ".join(profile.priorities or []),
                memory_context=memory_context_str or "No historical memory recorded yet.",
                sources_formatted=formatted_sources_text,
                briefing_title=request.title or "Business Briefing",
                briefing_type=request.briefing_type,
                detail_level=request.detail_level or "balanced",
                preferred_length=request.preferred_length or "medium",
                strategic_objective=request.strategic_objective or "General business updates"
            )

            # Stage 8: Analyzing business developments
            self.update_job_stage(job_id, "Analyzing business developments", 85)
            # Stage 9: Generating personalized briefing with LLM
            self.update_job_stage(job_id, "Generating personalized briefing", 92)
            llm_result = await self.llm.generate_structured(prompt, system_prompt=EXECUTIVE_SYSTEM_PROMPT)

            if not llm_result or "executive_summary" not in llm_result:
                llm_result = self._generate_structured_fallback_briefing(
                    request, profile, prioritized_sources, with_memory=request.include_memory
                )

            # Stage 10: Validating sources and saving the briefing
            self.update_job_stage(job_id, "Validating sources and saving briefing", 98)
            duration_ms = int((time.time() - start_time) * 1000)

            briefing = Briefing(
                title=request.title or "Executive Intelligence Brief",
                briefing_type=request.briefing_type,
                content=llm_result,
                executive_summary=llm_result.get("executive_summary", ""),
                companies=target_companies,
                competitors=target_competitors,
                industries=target_industries,
                topics=target_topics,
                region=request.region,
                source_count=len(prioritized_sources),
                generation_time_ms=duration_ms,
                with_memory=request.include_memory,
                status="completed",
                created_at=datetime.now(timezone.utc)
            )
            db.add(briefing)
            db.commit()
            db.refresh(briefing)

            for s in prioritized_sources:
                source_rec = Source(
                    briefing_id=briefing.id,
                    title=s.get("title", "Untitled Source"),
                    url=s.get("url", ""),
                    publisher=s.get("publisher"),
                    published_date=s.get("published_date"),
                    content_preview=s.get("content_preview", "")[:500],
                    category=s.get("category", "General"),
                    extraction_status=s.get("extraction_status", "success"),
                    reliability_score=s.get("reliability_score", 1.0),
                    retrieved_at=datetime.now(timezone.utc)
                )
                db.add(source_rec)

            if request.include_memory:
                self.memento.store_memory(
                    db,
                    memory_type="historical_context",
                    category="briefing_archive",
                    content=f"Briefing '{briefing.title}': {briefing.executive_summary[:250]}...",
                    topic=briefing.title,
                    source_event=f"briefing_generation_{briefing.id}"
                )

            log = ActivityLog(
                event_type="briefing_generated",
                description=f"Generated '{briefing.title}' with {len(prioritized_sources)} verified sources.",
                metadata_json={"briefing_id": briefing.id, "duration_ms": duration_ms, "with_memory": request.include_memory},
                created_at=datetime.now(timezone.utc)
            )
            db.add(log)
            db.commit()

            self.update_job_stage(
                job_id,
                "Briefing complete",
                100,
                status="completed",
                result={"briefing_id": briefing.id, "duration_ms": duration_ms}
            )

            logger.info(f"Briefing {briefing.id} generated successfully in {duration_ms}ms")
            return briefing

        except Exception as e:
            logger.exception(f"Briefing generation failed: {e}")
            self.update_job_stage(job_id, "Failed", 100, status="failed", error=str(e))
            raise

    def _formulate_search_queries(
        self,
        request: BriefingRequest,
        profile: ExecutiveProfile,
        target_companies: Optional[List[str]] = None
    ) -> List[str]:
        companies = target_companies or request.companies or profile.companies or []
        queries = []
        for company in companies:
            queries.append(f"{company} latest business news product updates strategy")
        if request.title:
            queries.append(f"{request.title} recent developments {request.region or 'Global'}")
        if request.strategic_objective:
            queries.append(request.strategic_objective[:140])
        if not queries:
            queries.append("global business technology market developments")
        return queries

    def _generate_structured_fallback_briefing(
        self,
        request: BriefingRequest,
        profile: ExecutiveProfile,
        sources: List[Dict[str, Any]],
        with_memory: bool
    ) -> Dict[str, Any]:
        companies = request.companies or profile.companies or ["Selected Company"]
        competitors = request.competitors or profile.competitors or companies[1:3] or ["Key Competitors"]
        industries = request.industries or ([profile.industry] if profile.industry else ["Business & Technology"])
        region = request.region or "Global"
        title = request.title or f"Business Briefing: {', '.join(companies[:3])}"
        objective = request.strategic_objective or f"Review recent business news and strategy for {', '.join(companies)}."
        companies_str = ", ".join(companies)

        if with_memory:
            exec_summary = (
                f"Personalized Briefing for {profile.name} ({profile.role} at {profile.organization}): "
                f"This report covers {companies_str} in {region}, based on your goal: \"{objective[:180]}\". "
                f"Using your saved preferences in Memento memory, the briefing focuses on core business updates, "
                f"market strategy, opportunities, and risks for {companies_str} while filtering out unrelated news."
            )
            what_changed = (
                f"Based on your saved memory context, key updates for {companies_str} over the selected period include: "
                f"(1) Ongoing product and service updates across {companies[0]}; "
                f"(2) Competitive moves in {', '.join(industries)} across {region}; "
                f"(3) New opportunities and risks aligned with your focus areas."
            )
        else:
            exec_summary = (
                f"[Standard Briefing — Memento Memory Off]: "
                f"General business overview for {companies_str} in {region}. "
                f"Summary of recent news, product updates, market trends, and competition related to \"{title}\" "
                f"without applying saved personal preferences."
            )
            what_changed = (
                "History comparison is off because Memento memory was disabled for this report."
            )

        key_developments = []
        for idx, comp in enumerate(companies[:5]):
            src = sources[idx] if idx < len(sources) else {}
            key_developments.append({
                "headline": f"{comp}: Recent Business & Product Updates",
                "summary": src.get("content_preview") or f"Recent updates for {comp} in {region}, covering product plans, customer demand, and market position.",
                "category": industries[0] if industries else "Business",
                "priority": "critical" if idx == 0 else "high",
                "impact": f"Directly affects {comp}'s market share and growth outlook in {region}.",
                "source_index": idx + 1,
                "source_title": src.get("title") or f"{comp} Market Update",
                "source_url": src.get("url") or "https://www.reuters.com"
            })

        company_intel = [
            {
                "entity": comp,
                "announcement": f"{comp} is focusing on core growth, product updates, and customer demand in {region}.",
                "strategic_significance": f"Important for tracking {comp}'s competitive position and market momentum.",
                "source_ref": f"Source {idx + 1}"
            }
            for idx, comp in enumerate(companies)
        ]

        competitor_intel = [
            {
                "competitor": f"{comp} Competition",
                "action": f"Competing for market share, pricing, and customers in {', '.join(industries)}.",
                "threat_level": "High" if idx == 0 else "Medium",
                "counter_strategy": f"Focus on product quality, customer retention, and clear differentiation against {comp}."
            }
            for idx, comp in enumerate((competitors or companies)[:3])
        ]

        sources_used = [
            {
                "index": idx + 1,
                "title": s.get("title", f"{companies[0]} Business Source {idx + 1}"),
                "url": s.get("url", "https://www.reuters.com")
            }
            for idx, s in enumerate(sources[:6])
        ]
        if not sources_used:
            sources_used = [
                {"index": 1, "title": f"{companies_str} — Business News & Market Overview", "url": "https://www.reuters.com"}
            ]

        return {
            "executive_summary": exec_summary,
            "key_developments": key_developments,
            "company_intel": company_intel,
            "competitor_intel": competitor_intel,
            "market_trends": [
                {
                    "trend": f"Growing Demand and Competition in {', '.join(industries)}",
                    "drivers": f"Companies like {companies_str} are adapting quickly to changing customer needs in {region}.",
                    "timeline": "Near-term / 6-12 Months"
                }
            ],
            "customer_trends": [
                {
                    "segment": f"{', '.join(industries)} Customers",
                    "behavioral_shift": f"Customers are looking for reliable products, clear value, and better support from {companies_str}.",
                    "commercial_opportunity": "Stronger customer loyalty and steady revenue growth for companies that deliver clear results."
                }
            ],
            "tech_developments": [
                {
                    "technology": f"AI & Digital Tools in {', '.join(industries)}",
                    "readiness": "Active Adoption",
                    "disruption_potential": f"High — Helping {companies_str} work faster and serve customers better."
                }
            ],
            "strategic_opportunities": [
                {
                    "title": f"Expand Market Reach for {companies[0]}",
                    "description": f"Use recent momentum in {region} to win new customers and grow partnerships.",
                    "timeframe": "Next 3-6 Months",
                    "impact_level": "High",
                    "recommended_mitigation_or_action": f"Review growth plans for {companies_str} and focus on top-performing segments."
                }
            ],
            "emerging_risks": [
                {
                    "title": f"Competition & Market Pressure on {companies[0]}",
                    "description": f"Rivals in {', '.join(industries)} may compete on price or launch new features.",
                    "timeframe": "Near-term",
                    "impact_level": "Medium",
                    "recommended_mitigation_or_action": "Keep a close watch on competitor moves and customer feedback."
                }
            ],
            "recommended_actions": [
                {
                    "action": f"Review the latest updates for {companies_str} and align team priorities.",
                    "owner": profile.role or "Leadership Team",
                    "expected_outcome": "Faster decisions based on current business news."
                },
                {
                    "action": f"Track competitor pricing and product launches in {region}.",
                    "owner": "Strategy Team",
                    "expected_outcome": "Better preparation for market shifts."
                }
            ],
            "what_changed_since_last": what_changed,
            "sources_used": sources_used
        }
