"""Database session and connection management using standard SQLAlchemy SQLite."""
import os
from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import DeclarativeBase, sessionmaker, Session
from app.config import get_settings

settings = get_settings()

os.makedirs("data", exist_ok=True)

# Standard SQLite engine (lightning fast and 100% compatible with Python 3.14)
DATABASE_URL = settings.DATABASE_URL.replace("+aiosqlite", "")
if not DATABASE_URL.startswith("sqlite"):
    DATABASE_URL = "sqlite:///./executiveintel.db"

engine = create_engine(
    DATABASE_URL,
    echo=False,
    connect_args={"check_same_thread": False}
)

SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


class Base(DeclarativeBase):
    pass


def get_db() -> Generator[Session, None, None]:
    """Dependency for obtaining db session in FastAPI endpoints."""
    db = SessionLocal()
    try:
        yield db
        db.commit()
    except Exception:
        db.rollback()
        raise
    finally:
        db.close()


def init_db() -> None:
    """Create all database tables on application startup."""
    from app.models import models  # noqa: F401
    Base.metadata.create_all(bind=engine)
