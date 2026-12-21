"""FastAPI Main Application Entrypoint for ExecutiveIntel AI."""
import logging
from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import get_settings
from app.database.session import init_db
from app.api.routes import router as api_router
from app.services.scheduler_service import SchedulerService

logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("executiveintel")
settings = get_settings()


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application startup and shutdown lifecycles."""
    logger.info("Initializing ExecutiveIntel AI database tables...")
    init_db()
    
    logger.info("Starting background APScheduler service...")
    scheduler = SchedulerService.get_instance()
    scheduler.start()
    
    yield
    
    logger.info("Shutting down background services...")
    scheduler.shutdown()


app = FastAPI(
    title="ExecutiveIntel AI — Personalized Business Briefing API",
    description="Enterprise SaaS Generative AI platform for executive intelligence combining Firecrawl retrieval and Memento persistent memory.",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS Middleware configuration - Allow all local browser origins seamlessly
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Router
app.include_router(api_router)


@app.get("/", tags=["Root"])
def root():
    return {
        "product": "ExecutiveIntel AI",
        "tagline": "Intelligence that remembers. Insights that matter.",
        "version": "1.0.0",
        "docs": "/docs",
        "health": "/api/health"
    }


if __name__ == "__main__":
    import uvicorn
    uvicorn.run("app.main:app", host=settings.HOST, port=settings.PORT, reload=True)
