"""Configuration module for ExecutiveIntel AI."""
import os
from functools import lru_cache
from typing import List
from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    # Server
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    ENVIRONMENT: str = "development"
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173"

    # Database
    DATABASE_URL: str = "sqlite+aiosqlite:///./executiveintel.db"

    # LLM Settings
    LLM_PROVIDER: str = "gemini"  # "gemini" or "openai"
    GEMINI_API_KEY: str = ""
    OPENAI_API_KEY: str = ""
    LLM_MODEL: str = "gemini-2.0-flash"
    LLM_TIMEOUT: int = 60
    LLM_MAX_RETRIES: int = 2

    # Firecrawl
    FIRECRAWL_API_KEY: str = ""
    FIRECRAWL_BASE_URL: str = "https://api.firecrawl.dev"
    FIRECRAWL_TIMEOUT: int = 30
    MAX_SOURCES: int = 10
    MAX_SEARCH_QUERIES: int = 5

    # Memento Memory
    MEMENTO_ENABLED: bool = True
    MEMENTO_API_KEY: str = ""
    MEMENTO_BASE_URL: str = "http://localhost:8765"
    MEMENTO_STORAGE_PATH: str = "./data/memento_store.db"

    # Cache & Optimization
    BRIEFING_CACHE_HOURS: int = 2

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        extra="ignore"
    )

    @property
    def cors_origins_list(self) -> List[str]:
        return [origin.strip() for origin in self.CORS_ORIGINS.split(",") if origin.strip()]


@lru_cache()
def get_settings() -> Settings:
    return Settings()
