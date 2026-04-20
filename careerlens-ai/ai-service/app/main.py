from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.api import analyse, rewrite, cover_letter, market
from app.config import settings

app = FastAPI(
    title="CareerLens AI Service",
    description="Gemini Flash-powered resume analysis API",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[settings.frontend_url, settings.backend_url],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(analyse.router, prefix="/api", tags=["Analysis"])
app.include_router(rewrite.router, prefix="/api", tags=["Rewrite"])
app.include_router(cover_letter.router, prefix="/api", tags=["Cover Letter"])
app.include_router(market.router, prefix="/api", tags=["Market"])

@app.get("/health")
def health():
    return {"status": "ok", "model": settings.gemini_model}
