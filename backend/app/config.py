import os
from pydantic import BaseModel
from dotenv import load_dotenv

load_dotenv()

class Settings(BaseModel):
    PROJECT_NAME: str = "BoloSafe Backend"
    VERSION: str = "1.0.0"
    API_PREFIX: str = "/api"
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    OPENAI_API_KEY: str = os.getenv("OPENAI_API_KEY", "")
    AI_PROVIDER: str = os.getenv("AI_PROVIDER", "gemini")
    ALLOW_ORIGINS: list[str] = ["*"]
    
    @property
    def has_ai_key(self) -> bool:
        if self.AI_PROVIDER == "gemini" and self.GEMINI_API_KEY:
            return True
        if self.AI_PROVIDER == "openai" and self.OPENAI_API_KEY:
            return True
        return False

settings = Settings()
