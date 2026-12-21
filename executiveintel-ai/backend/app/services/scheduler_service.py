"""Automated Recurring Briefing Scheduler Service using standard Session."""
import asyncio
import logging
from datetime import datetime, timezone
from typing import Optional
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from sqlalchemy import select

from app.database.session import SessionLocal
from app.models.models import ScheduleConfig, ActivityLog
from app.schemas.schemas import BriefingRequest

logger = logging.getLogger(__name__)


class SchedulerService:
    _instance: Optional["SchedulerService"] = None

    def __init__(self):
        self.scheduler = AsyncIOScheduler()
        self.is_running = False

    @classmethod
    def get_instance(cls) -> "SchedulerService":
        if cls._instance is None:
            cls._instance = SchedulerService()
        return cls._instance

    def start(self):
        if not self.is_running:
            try:
                # Only start if there is an active running event loop
                asyncio.get_running_loop()
                self.scheduler.start()
                self.is_running = True
                logger.info("SchedulerService initialized and running.")
            except RuntimeError:
                logger.info("No running event loop for AsyncIOScheduler. Running in synchronous/test mode.")
            except Exception as e:
                logger.error(f"Error starting scheduler: {e}")

    def shutdown(self):
        if self.is_running:
            self.scheduler.shutdown(wait=False)
            self.is_running = False
            logger.info("SchedulerService shut down.")

    def update_schedule(self, config_id: int):
        """Reconfigure scheduler jobs when executive schedule settings are updated."""
        with SessionLocal() as db:
            res = db.execute(select(ScheduleConfig).where(ScheduleConfig.id == config_id))
            cfg = res.scalar_one_or_none()
            if not cfg:
                return

            job_id = f"briefing_schedule_{cfg.id}"
            if self.scheduler.get_job(job_id):
                self.scheduler.remove_job(job_id)

            if not cfg.is_active or cfg.frequency == "manual":
                logger.info(f"Schedule {cfg.id} is inactive or manual.")
                return

            hour, minute = 8, 0
            if cfg.preferred_time and ":" in cfg.preferred_time:
                parts = cfg.preferred_time.split(":")
                try:
                    hour, minute = int(parts[0]), int(parts[1])
                except Exception:
                    pass

            if cfg.frequency == "daily":
                self.scheduler.add_job(
                    self._execute_scheduled_briefing,
                    "cron",
                    hour=hour,
                    minute=minute,
                    timezone=cfg.timezone or "UTC",
                    id=job_id,
                    args=[cfg.id],
                    replace_existing=True
                )
            elif cfg.frequency == "weekly":
                self.scheduler.add_job(
                    self._execute_scheduled_briefing,
                    "cron",
                    day_of_week="mon",
                    hour=hour,
                    minute=minute,
                    timezone=cfg.timezone or "UTC",
                    id=job_id,
                    args=[cfg.id],
                    replace_existing=True
                )

    async def _execute_scheduled_briefing(self, schedule_id: int):
        """Worker executing the scheduled briefing generation."""
        from app.services.briefing_service import BriefingService
        from app.utils.helpers import generate_job_id

        with SessionLocal() as db:
            res = db.execute(select(ScheduleConfig).where(ScheduleConfig.id == schedule_id))
            cfg = res.scalar_one_or_none()
            if not cfg or not cfg.is_active:
                return

            service = BriefingService()
            job_id = generate_job_id()
            request = BriefingRequest(
                title=f"Scheduled {cfg.briefing_type.replace('_', ' ').title()}",
                briefing_type=cfg.briefing_type,
                include_memory=True
            )

            try:
                briefing = await service.execute_generation_pipeline(db, request, job_id)
                cfg.last_run = datetime.now(timezone.utc)
                db.commit()
                logger.info(f"Scheduled briefing {briefing.id} completed successfully.")
            except Exception as e:
                logger.error(f"Scheduled briefing failed: {e}")
