"""Pydantic v2 schemas for ExecutiveIntel AI."""
from datetime import datetime
from typing import Any, Dict, List, Optional
from pydantic import BaseModel, Field, HttpUrl, ConfigDict


# --- Executive Profile Schemas ---
class ExecutiveProfileBase(BaseModel):
    name: str = Field(..., json_schema_extra={"example": "Elena Vance"})
    role: str = Field(..., json_schema_extra={"example": "Chief Strategy Officer"})
    organization: str = Field(..., json_schema_extra={"example": "Aura Capital Partners"})
    industry: str = Field(..., json_schema_extra={"example": "Enterprise Software & AI"})
    interests: List[str] = Field(default_factory=list, json_schema_extra={"example": ["Artificial Intelligence", "Semiconductors", "Cloud Infrastructure"]})
    companies: List[str] = Field(default_factory=list, json_schema_extra={"example": ["NVIDIA", "Microsoft", "OpenAI"]})
    competitors: List[str] = Field(default_factory=list, json_schema_extra={"example": ["AMD", "Google DeepMind", "Amazon AWS"]})
    regions: List[str] = Field(default_factory=lambda: ["North America", "Global", "Asia-Pacific"])
    priorities: List[str] = Field(default_factory=lambda: ["Strategic Acquisitions", "Tech Moats", "Regulatory Compliance"])
    briefing_length: str = Field(default="medium")
    briefing_frequency: str = Field(default="daily")
    detail_level: str = Field(default="balanced")
    report_format: str = Field(default="structured_digest")


class ExecutiveProfileCreate(ExecutiveProfileBase):
    pass


class ExecutiveProfileUpdate(BaseModel):
    name: Optional[str] = None
    role: Optional[str] = None
    organization: Optional[str] = None
    industry: Optional[str] = None
    interests: Optional[List[str]] = None
    companies: Optional[List[str]] = None
    competitors: Optional[List[str]] = None
    regions: Optional[List[str]] = None
    priorities: Optional[List[str]] = None
    briefing_length: Optional[str] = None
    briefing_frequency: Optional[str] = None
    detail_level: Optional[str] = None
    report_format: Optional[str] = None


class ExecutiveProfileResponse(ExecutiveProfileBase):
    id: int
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Source Schemas ---
class SourceItem(BaseModel):
    id: Optional[int] = None
    title: str
    url: str
    publisher: Optional[str] = "Web Source"
    published_date: Optional[str] = None
    retrieved_at: Optional[datetime] = None
    content_preview: Optional[str] = None
    category: Optional[str] = None
    extraction_status: str = "success"
    reliability_score: float = 1.0
    model_config = ConfigDict(from_attributes=True)


# --- Structured Briefing Content Sections (12 sections) ---
class KeyDevelopment(BaseModel):
    headline: str
    summary: str
    category: str
    priority: str = "medium"  # critical, high, medium, watch
    impact: str
    source_index: Optional[int] = None
    source_url: Optional[str] = None
    source_title: Optional[str] = None


class OpportunityRiskItem(BaseModel):
    title: str
    description: str
    timeframe: str = "Near-term"
    impact_level: str = "High"  # High, Medium, Low
    recommended_mitigation_or_action: str


class BriefingContent(BaseModel):
    executive_summary: str
    key_developments: List[KeyDevelopment] = Field(default_factory=list)
    company_intel: List[Dict[str, Any]] = Field(default_factory=list)
    competitor_intel: List[Dict[str, Any]] = Field(default_factory=list)
    market_trends: List[Dict[str, Any]] = Field(default_factory=list)
    customer_trends: List[Dict[str, Any]] = Field(default_factory=list)
    tech_developments: List[Dict[str, Any]] = Field(default_factory=list)
    strategic_opportunities: List[OpportunityRiskItem] = Field(default_factory=list)
    emerging_risks: List[OpportunityRiskItem] = Field(default_factory=list)
    recommended_actions: List[Dict[str, str]] = Field(default_factory=list)
    what_changed_since_last: Optional[str] = None
    sources: List[SourceItem] = Field(default_factory=list)


# --- Briefing Request & Response ---
class BriefingRequest(BaseModel):
    title: Optional[str] = "Daily Executive Intelligence Brief"
    briefing_type: str = Field(default="daily_brief", example="daily_brief")
    companies: Optional[List[str]] = None
    competitors: Optional[List[str]] = None
    industries: Optional[List[str]] = None
    topics: Optional[List[str]] = None
    region: Optional[str] = "Global"
    date_range: Optional[str] = "Past 24 Hours"
    strategic_objective: Optional[str] = "Comprehensive competitive and strategic monitoring"
    preferred_length: Optional[str] = "medium"
    detail_level: Optional[str] = "balanced"
    include_memory: bool = True


class BriefingResponse(BaseModel):
    id: int
    title: str
    briefing_type: str
    content: BriefingContent
    executive_summary: str
    companies: List[str]
    competitors: List[str]
    industries: List[str]
    topics: List[str]
    region: Optional[str] = None
    source_count: int
    generation_time_ms: int
    with_memory: bool
    status: str
    created_at: datetime
    sources: List[SourceItem] = Field(default_factory=list)
    model_config = ConfigDict(from_attributes=True)


class BriefingListItem(BaseModel):
    id: int
    title: str
    briefing_type: str
    executive_summary: str
    source_count: int
    with_memory: bool
    status: str
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Memory Schemas (Memento) ---
class MemoryRecordCreate(BaseModel):
    memory_type: str = Field(...)
    category: str = Field(...)
    content: str = Field(...)
    topic: Optional[str] = None
    lifecycle_status: str = "active"


class MemoryRecordUpdate(BaseModel):
    content: Optional[str] = None
    topic: Optional[str] = None
    category: Optional[str] = None
    lifecycle_status: Optional[str] = None
    is_active: Optional[bool] = None


class MemoryRecordResponse(BaseModel):
    id: int
    memory_type: str
    category: str
    content: str
    topic: Optional[str] = None
    lifecycle_status: str
    is_active: bool
    created_at: datetime
    updated_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Feedback Schemas ---
class FeedbackCreate(BaseModel):
    briefing_id: Optional[int] = None
    feedback_type: str = Field(...)
    rating: Optional[int] = None
    content: str = Field(...)
    section_name: Optional[str] = "strategic_opportunities"


class FeedbackResponse(BaseModel):
    id: int
    briefing_id: Optional[int]
    feedback_type: str
    rating: Optional[int]
    content: Optional[str]
    section_name: Optional[str]
    applied_to_memory: bool
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


# --- Evaluation Schemas ---
class EvaluationRequest(BaseModel):
    briefing_id: int


class EvaluationResponse(BaseModel):
    id: int
    briefing_id: int
    relevance_score: float
    factual_consistency: float
    personalization_score: float
    completeness_score: float
    citation_coverage: float
    evaluation_method: str
    details: Dict[str, Any]
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)


class MemoryComparisonResponse(BaseModel):
    topic: str
    without_memory: Dict[str, Any]
    with_memory: Dict[str, Any]
    comparison_analysis: Dict[str, Any]
    academic_metrics: Dict[str, float]


# --- Schedule Schemas ---
class ScheduleConfigRequest(BaseModel):
    frequency: str = Field(...)
    preferred_time: str = Field("08:00")
    timezone: str = Field("UTC")
    briefing_type: str = Field("daily_brief")
    is_active: bool = True


class ScheduleConfigResponse(BaseModel):
    id: int
    frequency: str
    preferred_time: Optional[str]
    timezone: str
    briefing_type: str
    is_active: bool
    last_run: Optional[datetime]
    next_run: Optional[datetime]
    model_config = ConfigDict(from_attributes=True)


# --- Intelligence Query Requests ---
class IntelligenceSearchRequest(BaseModel):
    query: str
    category: Optional[str] = "market"
    limit: int = 5


class CompanyIntelRequest(BaseModel):
    company_name: str
    industry: Optional[str] = None
    focus_areas: Optional[List[str]] = None


class CompetitorIntelRequest(BaseModel):
    competitors: List[str]
    comparison_criteria: Optional[List[str]] = None


class TechRadarRequest(BaseModel):
    category: str = "Generative AI"
    timeframe: str = "Past 30 Days"


class CustomerTrendsRequest(BaseModel):
    industry: str
    topics: Optional[List[str]] = None


# --- Asynchronous Job Tracking ---
class JobStatus(BaseModel):
    job_id: str
    status: str  # queued, running, completed, failed
    progress: int  # 0 to 100
    current_stage: str
    stages_completed: List[str]
    total_stages: int = 10
    result: Optional[Dict[str, Any]] = None
    error: Optional[str] = None


# --- System Status & Overview ---
class IntegrationItem(BaseModel):
    name: str
    status: str  # connected, not_configured, error
    details: str
    is_available: bool


class SettingsStatusResponse(BaseModel):
    llm_provider: str
    llm_model: str
    llm_status: str
    firecrawl_status: str
    memento_status: str
    database_status: str
    active_integrations: List[IntegrationItem]


class OverviewResponse(BaseModel):
    executive_name: str
    organization: str
    briefings_count: int
    sources_analyzed: int
    active_memories_count: int
    latest_briefing: Optional[BriefingListItem] = None
    recent_developments: List[KeyDevelopment] = Field(default_factory=list)
    system_status: str
    last_updated: datetime


class ActivityLogResponse(BaseModel):
    id: int
    event_type: str
    description: str
    metadata_json: Optional[Dict[str, Any]] = None
    created_at: datetime
    model_config = ConfigDict(from_attributes=True)
