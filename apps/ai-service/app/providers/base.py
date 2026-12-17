from abc import ABC, abstractmethod
from pydantic import BaseModel


class GeneratedDraft(BaseModel):
    title: str
    statement: str
    explanation: str
    provider: str


class AIProvider(ABC):
    @abstractmethod
    async def health(self) -> dict[str, str]:
        raise NotImplementedError


class MockAIProvider(AIProvider):
    async def health(self) -> dict[str, str]:
        return {"provider": "mock", "status": "ready"}


def get_ai_provider(name: str) -> AIProvider:
    # Additional providers (gemini, openai, anthropic) will be registered here in Phase 10.
    return MockAIProvider()
