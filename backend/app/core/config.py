from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    app_name: str = "Network"
    database_url: str = "postgresql+psycopg://network:network@localhost:5432/network"
    api_v1_prefix: str = "/api/v1"
    cors_origins: str = "http://localhost:3000"
    api_auth_token: str = ""
    upload_dir: str = "uploads"
    max_upload_mb: int = 5

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",") if origin.strip()]


@lru_cache
def get_settings() -> Settings:
    return Settings()
