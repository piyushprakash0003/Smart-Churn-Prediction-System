from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    groq_api_key: str = ""
    mongo_uri: str = "mongodb://localhost:27017"
    mongo_db: str = "retention_platform"
    ml_model_path: str = "app/models/churn_model.joblib"
    secret_key: str = ""

    class Config:
        env_file = ".env"

settings = Settings()
