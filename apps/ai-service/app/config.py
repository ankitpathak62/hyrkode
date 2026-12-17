from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file="../../.env", extra="ignore")

    service_name: str = "prepforge-ai-service"
    service_version: str = "0.1.0"
    ai_provider: str = "mock"
    ai_service_internal_key: str = "dev_only_ai_internal_shared_secret"


settings = Settings()
