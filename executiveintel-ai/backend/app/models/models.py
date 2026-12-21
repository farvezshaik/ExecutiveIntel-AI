"""SQLAlchemy ORM models for ExecutiveIntel AI."""
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from sqlalchemy import (
    Boolean,
    Column,
    DateTime,
    Float,
    ForeignKey,
    Integer,
    JSON,
    String,
    Text,
)
from sqlalchemy.orm import relationship
from app.database.session import Base


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


class ExecutiveProfile(Base):
    __tablename__ = "executive_profiles"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String(255), nullable=False)
    role = Column(String(255), nullable=False)
    organization = Column(String(255), nullable=False)
    industry = Column(String(255), nullable=False)
    
    # JSON lists
    interests = Column(JSON, default=list)  # List[str]
    companies = Column(JSON, default=list)  # List[str]
    competitors = Column(JSON, default=list)  # List[str]
    regions = Column(JSON, default=list)  # List[str]
    priorities = Column(JSON, default=list)  # List[str]

    # Briefing preferences
    briefing_length = Column(String(50), default="medium")  # short, medium, comprehensive
    briefing_frequency = Column(String(50), default="daily")  # daily, weekly, on-demand
    detail_level = Column(String(50), default="balanced")  # executive_bullets, balanced, deep_dive
    report_format = Column(String(50), default="structured_digest")

    created_at = Column(DateTime(timezone=True), default=utc_now)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)


class Briefing(Base):
    __tablename__ = "briefings"

    id = Column(Integer, primary_key=True, index=True)
    title = Column(String(500), nullable=False)
    briefing_type = Column(String(100), default="daily_brief")
    
    # Serialized structured briefing
    content = Column(JSON, nullable=False)  # Full 12-section structured briefing dict
    executive_summary = Column(Text, nullable=False)

    # Context & filters used
    companies = Column(JSON, default=list)
    competitors = Column(JSON, default=list)
    industries = Column(JSON, default=list)
    topics = Column(JSON, default=list)
    region = Column(String(100), nullable=True)

    # Metrics
    source_count = Column(Integer, default=0)
    generation_time_ms = Column(Integer, default=0)
    with_memory = Column(Boolean, default=True)
    status = Column(String(50), default="completed")  # pending, processing, completed, failed
    error_message = Column(Text, nullable=True)

    created_at = Column(DateTime(timezone=True), default=utc_now, index=True)

    # Relationships
    sources = relationship("Source", back_populates="briefing", cascade="all, delete-orphan")
    feedbacks = relationship("Feedback", back_populates="briefing", cascade="all, delete-orphan")
    evaluations = relationship("EvaluationResult", back_populates="briefing", cascade="all, delete-orphan")


class Source(Base):
    __tablename__ = "sources"

    id = Column(Integer, primary_key=True, index=True)
    briefing_id = Column(Integer, ForeignKey("briefings.id", ondelete="CASCADE"), nullable=True, index=True)
    title = Column(String(500), nullable=False)
    url = Column(String(1000), nullable=False)
    publisher = Column(String(255), nullable=True)
    published_date = Column(String(100), nullable=True)
    retrieved_at = Column(DateTime(timezone=True), default=utc_now)
    content_preview = Column(Text, nullable=True)
    category = Column(String(100), nullable=True)
    extraction_status = Column(String(50), default="success")  # success, filtered, failed
    reliability_score = Column(Float, default=1.0)

    briefing = relationship("Briefing", back_populates="sources")


class MemoryRecord(Base):
    """
    Memento persistent memory record.
    Implements typed memories with lifecycles (active, superseded, archived).
    """
    __tablename__ = "memory_records"

    id = Column(Integer, primary_key=True, index=True)
    memory_type = Column(String(100), nullable=False)  # preference, priority, historical_context, feedback, entity_interest
    category = Column(String(100), nullable=False)      # industry, competitor, technology, executive_style, decision_rule
    content = Column(Text, nullable=False)
    topic = Column(String(255), nullable=True, index=True)
    
    # Lifecycle status
    lifecycle_status = Column(String(50), default="active")  # active, superseded, archived
    is_active = Column(Boolean, default=True, index=True)
    relevance_weight = Column(Float, default=1.0)
    
    # Audit trail
    associated_briefing_id = Column(Integer, nullable=True)
    source_event = Column(String(255), default="executive_interaction")
    
    created_at = Column(DateTime(timezone=True), default=utc_now)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)


class Feedback(Base):
    __tablename__ = "feedbacks"

    id = Column(Integer, primary_key=True, index=True)
    briefing_id = Column(Integer, ForeignKey("briefings.id", ondelete="CASCADE"), nullable=True)
    feedback_type = Column(String(50), default="general")  # thumbs_up, thumbs_down, correction, focus_request
    rating = Column(Integer, nullable=True)  # 1-5 or 1/-1
    content = Column(Text, nullable=True)
    section_name = Column(String(100), nullable=True)
    applied_to_memory = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    briefing = relationship("Briefing", back_populates="feedbacks")


class EvaluationResult(Base):
    __tablename__ = "evaluation_results"

    id = Column(Integer, primary_key=True, index=True)
    briefing_id = Column(Integer, ForeignKey("briefings.id", ondelete="CASCADE"), nullable=False)
    
    # Core benchmark dimensions (0.0 to 1.0)
    relevance_score = Column(Float, nullable=False, default=0.0)
    factual_consistency = Column(Float, nullable=False, default=0.0)
    personalization_score = Column(Float, nullable=False, default=0.0)
    completeness_score = Column(Float, nullable=False, default=0.0)
    citation_coverage = Column(Float, nullable=False, default=0.0)
    
    evaluation_method = Column(String(100), default="hybrid_llm_programmatic")
    details = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), default=utc_now)

    briefing = relationship("Briefing", back_populates="evaluations")


class ScheduleConfig(Base):
    __tablename__ = "schedule_configs"

    id = Column(Integer, primary_key=True, index=True)
    frequency = Column(String(50), default="manual")  # manual, daily, weekly
    preferred_time = Column(String(20), default="08:00")  # HH:MM
    timezone = Column(String(100), default="UTC")
    briefing_type = Column(String(100), default="daily_brief")
    is_active = Column(Boolean, default=False)
    last_run = Column(DateTime(timezone=True), nullable=True)
    next_run = Column(DateTime(timezone=True), nullable=True)
    created_at = Column(DateTime(timezone=True), default=utc_now)
    updated_at = Column(DateTime(timezone=True), default=utc_now, onupdate=utc_now)


class ActivityLog(Base):
    __tablename__ = "activity_logs"

    id = Column(Integer, primary_key=True, index=True)
    event_type = Column(String(100), nullable=False, index=True)
    description = Column(Text, nullable=False)
    metadata_json = Column(JSON, default=dict)
    created_at = Column(DateTime(timezone=True), default=utc_now, index=True)
