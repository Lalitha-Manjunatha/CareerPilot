"""
CareerPilot – FastAPI Application Entry Point
"""
import os
from contextlib import asynccontextmanager
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from config import settings
from database import init_db

# Import all route modules
from routes.auth import router as auth_router
from routes.resume import router as resume_router
from routes.jobs import router as jobs_router
from routes.coverletter import router as coverletter_router
from routes.applications import router as applications_router


# ── Lifespan (replaces deprecated @app.on_event) ──
@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    init_db()
    print("✅ CareerPilot API started. DB initialized.")
    print(f"📖 API docs: http://localhost:8000/api/docs")
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "your_gemini_api_key_here":
        print("⚠️  WARNING: GEMINI_API_KEY not set — AI features will not work.")
        print("   Get a free key at: https://aistudio.google.com/app/apikey")
    yield
    # Shutdown (nothing to clean up)


# ── Create FastAPI app ──
app = FastAPI(
    title="CareerPilot API",
    description="AI-Powered Job & Internship Assistant — Backend API",
    version="1.0.0",
    docs_url="/api/docs",
    redoc_url="/api/redoc",
    openapi_url="/api/openapi.json",
    lifespan=lifespan,
)

# ── CORS Middleware ──
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# ── Global Exception Handler ──
@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception):
    """Catch-all handler — returns a clean JSON error instead of a 500 HTML page."""
    return JSONResponse(
        status_code=500,
        content={"detail": "An unexpected server error occurred. Please try again."},
    )


# ── Register Routes ──
app.include_router(auth_router,         prefix="/api")
app.include_router(resume_router,       prefix="/api")
app.include_router(jobs_router,         prefix="/api")
app.include_router(coverletter_router,  prefix="/api")
app.include_router(applications_router, prefix="/api")


# ── Health Check ──
@app.get("/api/health", tags=["Health"])
def health_check():
    """Health check — used by Render and monitoring tools."""
    ai_ready = bool(settings.GEMINI_API_KEY and settings.GEMINI_API_KEY != "your_gemini_api_key_here")
    return {
        "status": "ok",
        "version": "1.0.0",
        "ai_ready": ai_ready,
    }


# ── Entry point for local development ──
if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
