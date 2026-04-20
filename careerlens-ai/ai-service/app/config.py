from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    gemini_api_key: str = ""
    gemini_model: str = "gemini-2.0-flash"
    huggingface_api_token: str = ""
    jsearch_api_key: str = ""
    database_url: str = ""
    redis_url: str = "redis://localhost:6379"
    frontend_url: str = "http://localhost:3000"
    backend_url: str = "http://localhost:4000"

    max_input_tokens: int = 6000
    max_output_tokens: int = 2000

    class Config:
        env_file = ".env"

settings = Settings()
