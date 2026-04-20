from fastapi import APIRouter, HTTPException
from app.services.job_fetcher import fetch_live_job_descriptions
from app.services.gemini_service import call_gemini
import json

router = APIRouter()

@router.get("/market/skills")
async def get_trending_skills(role: str = "Software Engineer"):
    """Analyse live JDs to extract trending skills for a role."""
    try:
        jds = await fetch_live_job_descriptions(role, count=15)
        if not jds:
            return {"skills": [], "role": role}

        prompt = f"""Analyse these job descriptions for '{role}' and extract trending skills.
Return ONLY valid JSON: {{"skills": [{{"skill": string, "demand_pct": int 0-100, "trend_direction": "up|down|stable"}}]}}
Job descriptions:
{chr(10).join(jds[:5])[:3000]}"""

        result = call_gemini(prompt, use_cache=True, ttl=21600)  # 6hr cache
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
