from datetime import datetime, timezone
from fastapi import FastAPI
from pydantic import BaseModel

from app.config import settings
from app.providers.base import get_ai_provider

app = FastAPI(
    title="PrepForge AI Service",
    version=settings.service_version,
    description="Non-blocking Python FastAPI AI & Semantic Search Worker Service",
)


class HealthResponse(BaseModel):
    status: str
    service: str
    version: str
    provider: dict[str, str]
    timestamp: str


@app.get("/health", response_model=HealthResponse)
async def health_check() -> HealthResponse:
    provider = get_ai_provider(settings.ai_provider)
    provider_status = await provider.health()
    return HealthResponse(
        status="ok",
        service=settings.service_name,
        version=settings.service_version,
        provider=provider_status,
        timestamp=datetime.now(timezone.utc).isoformat(),
    )
