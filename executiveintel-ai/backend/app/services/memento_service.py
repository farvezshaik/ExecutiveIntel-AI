"""Memento Persistent Memory Service.

Implements Memento architecture (runmemento.com) - a local-first, LLM-agnostic
persistent memory layer.
Maintains typed executive memories with explicit lifecycles (active, superseded, archived),
privacy scrubbing of sensitive tokens, and contextual injection for briefings.
"""
import logging
from datetime import datetime, timezone
from typing import Any, Dict, List, Optional
from sqlalchemy import select, update, delete
from sqlalchemy.orm import Session

from app.config import get_settings
from app.models.models import MemoryRecord, ExecutiveProfile, Feedback
from app.utils.helpers import scrub_sensitive_tokens

logger = logging.getLogger(__name__)
settings = get_settings()


class MementoService:
    def __init__(self):
        self.enabled = settings.MEMENTO_ENABLED
        self.storage_path = settings.MEMENTO_STORAGE_PATH
        self.is_configured = self.enabled

    def store_memory(
        self,
        db: Session,
        memory_type: str,
        category: str,
        content: str,
        topic: Optional[str] = None,
        source_event: str = "executive_interaction"
    ) -> MemoryRecord:
        """Store a typed memory with privacy scrubbing into persistent Memento storage."""
        cleaned_content = scrub_sensitive_tokens(content.strip())
        
        # Check if an identical or conflicting active memory exists
        query = select(MemoryRecord).where(
            MemoryRecord.category == category,
            MemoryRecord.topic == topic,
            MemoryRecord.is_active == True
        )
        existing = db.execute(query).scalars().all()
        
        # In Memento lifecycle, prior outdated memories on the same specific topic get superseded
        if existing and topic:
            for old_mem in existing:
                if old_mem.content != cleaned_content:
                    old_mem.lifecycle_status = "superseded"
                    old_mem.is_active = False

        record = MemoryRecord(
            memory_type=memory_type,
            category=category,
            content=cleaned_content,
            topic=topic,
            lifecycle_status="active",
            is_active=True,
            source_event=source_event,
            created_at=datetime.now(timezone.utc),
            updated_at=datetime.now(timezone.utc)
        )
        db.add(record)
        db.commit()
        db.refresh(record)
        logger.info(f"Memento stored memory [{record.id}]: type={memory_type}, topic={topic}")
        return record

    def retrieve_memories(
        self,
        db: Session,
        category: Optional[str] = None,
        topic: Optional[str] = None,
        memory_type: Optional[str] = None,
        only_active: bool = True,
        limit: int = 50
    ) -> List[MemoryRecord]:
        """Query active memories from persistent storage."""
        stmt = select(MemoryRecord)
        if only_active:
            stmt = stmt.where(MemoryRecord.is_active == True)
        if category:
            stmt = stmt.where(MemoryRecord.category == category)
        if topic:
            stmt = stmt.where(MemoryRecord.topic == topic)
        if memory_type:
            stmt = stmt.where(MemoryRecord.memory_type == memory_type)
        
        stmt = stmt.order_by(MemoryRecord.updated_at.desc()).limit(limit)
        res = db.execute(stmt)
        return list(res.scalars().all())

    def get_executive_context(self, db: Session) -> Dict[str, Any]:
        """Retrieve structured Memento context including preferences, priorities, and rules."""
        memories = self.retrieve_memories(db, only_active=True, limit=100)
        
        context_by_category = {
            "preferences": [],
            "priorities": [],
            "competitors": [],
            "technologies": [],
            "feedback_rules": [],
            "historical_briefing_context": []
        }
        
        for mem in memories:
            item = {
                "id": mem.id,
                "type": mem.memory_type,
                "topic": mem.topic,
                "content": mem.content,
                "created_at": mem.created_at.isoformat() if mem.created_at else None
            }
            if mem.memory_type == "feedback":
                context_by_category["feedback_rules"].append(item)
            elif mem.memory_type == "priority":
                context_by_category["priorities"].append(item)
            elif mem.category == "competitor":
                context_by_category["competitors"].append(item)
            elif mem.category == "technology":
                context_by_category["technologies"].append(item)
            elif mem.memory_type == "historical_context":
                context_by_category["historical_briefing_context"].append(item)
            else:
                context_by_category["preferences"].append(item)

        return context_by_category

    def format_context_for_llm(self, db: Session) -> str:
        """Compile Memento memory graph into an organized Markdown block for LLM prompt injection."""
        ctx = self.get_executive_context(db)
        
        lines = ["--- MEMENTO PERSISTENT MEMORY CONTEXT ---"]
        
        if ctx["priorities"]:
            lines.append("ACTIVE STRATEGIC PRIORITIES:")
            for p in ctx["priorities"]:
                lines.append(f"• [{p['topic'] or 'Priority'}] {p['content']}")
                
        if ctx["competitors"]:
            lines.append("COMPETITOR WATCHLIST & MEMORY:")
            for c in ctx["competitors"]:
                lines.append(f"• [{c['topic'] or 'Competitor'}] {c['content']}")

        if ctx["technologies"]:
            lines.append("TECHNOLOGY MOATS & RADAR:")
            for t in ctx["technologies"]:
                lines.append(f"• [{t['topic'] or 'Tech'}] {t['content']}")

        if ctx["feedback_rules"]:
            lines.append("EXECUTIVE PREFERENCES & FEEDBACK DIRECTIVES:")
            for f in ctx["feedback_rules"]:
                lines.append(f"• Directive: {f['content']}")

        if ctx["historical_briefing_context"]:
            lines.append("PREVIOUS BRIEFING HIGHLIGHTS:")
            for h in ctx["historical_briefing_context"][:3]:
                lines.append(f"• Previous Brief [{h['topic']}]: {h['content']}")

        lines.append("--- END MEMENTO MEMORY BLOCK ---")
        return "\n".join(lines)

    def update_memory(
        self,
        db: Session,
        memory_id: int,
        content: Optional[str] = None,
        is_active: Optional[bool] = None,
        lifecycle_status: Optional[str] = None
    ) -> Optional[MemoryRecord]:
        """Update or toggle memory lifecycle."""
        query = select(MemoryRecord).where(MemoryRecord.id == memory_id)
        mem = db.execute(query).scalar_one_or_none()
        if not mem:
            return None
        
        if content is not None:
            mem.content = scrub_sensitive_tokens(content.strip())
        if is_active is not None:
            mem.is_active = is_active
        if lifecycle_status is not None:
            mem.lifecycle_status = lifecycle_status
            if lifecycle_status in ["archived", "superseded"]:
                mem.is_active = False
            elif lifecycle_status == "active":
                mem.is_active = True
                
        mem.updated_at = datetime.now(timezone.utc)
        db.commit()
        db.refresh(mem)
        return mem

    def delete_memory(self, db: Session, memory_id: int) -> bool:
        """Permanently delete a memory record."""
        query = delete(MemoryRecord).where(MemoryRecord.id == memory_id)
        res = db.execute(query)
        db.commit()
        return res.rowcount > 0

    def sync_profile_to_memory(self, db: Session, profile: ExecutiveProfile):
        """Seed Memento memory from Executive Profile."""
        for item in (profile.interests or []):
            self.store_memory(
                db, memory_type="interest", category="industry",
                content=f"Executive maintains high interest in {item}.",
                topic=item, source_event="onboarding_profile"
            )
        for comp in (profile.competitors or []):
            self.store_memory(
                db, memory_type="priority", category="competitor",
                content=f"Monitor strategic moves, pricing, and key hires for {comp}.",
                topic=comp, source_event="onboarding_profile"
            )
        for prio in (profile.priorities or []):
            self.store_memory(
                db, memory_type="priority", category="executive_style",
                content=f"Strategic priority mandate: {prio}.",
                topic=prio, source_event="onboarding_profile"
            )
