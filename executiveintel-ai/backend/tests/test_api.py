"""Comprehensive test suite for ExecutiveIntel AI backend models, services, and endpoints."""
import pytest
from app.database.session import init_db, SessionLocal
from app.api.routes import (
    get_health,
    get_settings_status,
    create_profile,
    get_profile,
    get_overview,
    create_memory,
    get_memories,
    update_memory_record,
    delete_memory_record,
    run_memory_comparison,
    submit_feedback
)
from app.schemas.schemas import (
    ExecutiveProfileCreate,
    MemoryRecordCreate,
    MemoryRecordUpdate,
    FeedbackCreate
)


@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    init_db()


def test_health_and_database_connectivity():
    with SessionLocal() as db:
        res = get_health(db)
        assert res["status"] == "healthy"
        assert res["database"] == "connected"
        assert res["service"] == "ExecutiveIntel AI Backend"


def test_settings_integration_status():
    with SessionLocal() as db:
        status = get_settings_status(db)
        assert status.database_status == "connected"
        assert status.memento_status == "connected"
        assert len(status.active_integrations) >= 4


def test_executive_onboarding_and_memento_sync():
    with SessionLocal() as db:
        profile_in = ExecutiveProfileCreate(
            name="Dr. Aris Thorne",
            role="Chief Investment Officer",
            organization="Vanguard Frontier Capital",
            industry="Artificial Intelligence & Semiconductors",
            interests=["Heterogeneous Packaging", "High Bandwidth Memory", "Sovereign Datacenters"],
            companies=["NVIDIA", "TSMC", "ASML"],
            competitors=["Intel Foundry", "Samsung Electronics"],
            regions=["Global", "North America", "East Asia"],
            priorities=["Margin Expansion", "Supply Chain Sovereignty"],
            briefing_length="medium",
            briefing_frequency="daily",
            detail_level="balanced"
        )
        created = create_profile(profile_in, db)
        assert created.name == "Dr. Aris Thorne"
        assert created.organization == "Vanguard Frontier Capital"

        retrieved = get_profile(db)
        assert retrieved.name == "Dr. Aris Thorne"

        # Verify Memento memory was populated from profile
        mems = get_memories(db=db)
        assert len(mems) >= 3


def test_memento_memory_lifecycle():
    with SessionLocal() as db:
        # 1. Create typed memory
        mem_in = MemoryRecordCreate(
            memory_type="priority",
            category="technology",
            content="Executive requires deep tracking of TSMC CoWoS capacity allocations.",
            topic="CoWoS Allocation",
            lifecycle_status="active"
        )
        created_mem = create_memory(mem_in, db)
        assert created_mem.is_active is True
        mem_id = created_mem.id

        # 2. Update lifecycle to superseded
        updated = update_memory_record(mem_id, MemoryRecordUpdate(
            lifecycle_status="superseded",
            is_active=False
        ), db)
        assert updated.is_active is False
        assert updated.lifecycle_status == "superseded"

        # 3. Delete memory
        del_res = delete_memory_record(mem_id, db)
        assert del_res is None


def test_memory_comparison_experiment():
    with SessionLocal() as db:
        res = run_memory_comparison(db)
        assert "without_memory" in res
        assert "with_memory" in res
        assert "comparison_analysis" in res
        assert "academic_metrics" in res
        assert res["academic_metrics"]["memento_personalization"] > res["academic_metrics"]["baseline_personalization"]


def test_feedback_directive_encoding():
    with SessionLocal() as db:
        fb_in = FeedbackCreate(
            feedback_type="correction",
            rating=5,
            content="Emphasize power grid interconnections over chip prices.",
            section_name="strategic_opportunities"
        )
        res = submit_feedback(fb_in, db)
        assert res.applied_to_memory is True

        # Verify encoded into Memento
        mems = get_memories(memory_type="feedback", db=db)
        assert len(mems) > 0
