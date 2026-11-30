"""
BoloSafe FastAPI Main Application
AI-Powered Multilingual Cybersecurity Assistant
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.api.analyze import router as analyze_router
from app.api.safety import router as safety_router
from app.api.languages import router as languages_router
from app.api.transcribe import router as transcribe_router
from app.api.tts import router as tts_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Backend API for BoloSafe - Multilingual Voice-First Cybersecurity Assistant",
    docs_url="/docs",
    redoc_url="/redoc"
)

# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.ALLOW_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(analyze_router, prefix=settings.API_PREFIX)
app.include_router(safety_router, prefix=settings.API_PREFIX)
app.include_router(languages_router, prefix=settings.API_PREFIX)
app.include_router(transcribe_router)
app.include_router(tts_router, prefix=settings.API_PREFIX)

@app.get("/api/health", tags=["Health"])
async def health_check():
    """
    Health check endpoint for Docker and monitoring.
    Reports operational status and AI provider configuration.
    """
    return {
        "status": "healthy",
        "service": "BoloSafe API",
        "version": settings.VERSION,
        "ai_provider": settings.AI_PROVIDER,
        "ai_key_configured": settings.has_ai_key,
        "engine": "BoloSafe Multilingual Cybersecurity Engine (Local + Modular AI)"
    }

@app.get("/", tags=["Root"])
async def root():
    return {
        "message": "Welcome to BoloSafe API",
        "tagline": "Your Language, Your Voice, Your Digital Safety",
        "docs": "/docs",
        "health": "/api/health"
    }
