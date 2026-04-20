"""
Live job market data fetcher using JSearch API (RapidAPI).
Results cached in Redis for 6 hours to stay within API limits.
"""
import json
import logging
import httpx
import redis as redis_lib
from app.config import settings

logger = logging.getLogger(__name__)
_redis = redis_lib.from_url(settings.redis_url, decode_responses=True)
CACHE_TTL = 6 * 60 * 60  # 6 hours

async def fetch_live_job_descriptions(job_role: str, count: int = 10) -> list[str]:
    """Fetch live JDs for a role. Returns list of JD text excerpts."""
    cache_key = f"jobs:{job_role}:{count}"
    cached = _redis.get(cache_key)
    if cached:
        logger.info(f"[JobFetcher] Cache HIT for {job_role}")
        return json.loads(cached)

    logger.info(f"[JobFetcher] Fetching live jobs for: {job_role}")

    if not settings.jsearch_api_key:
        logger.warning("[JobFetcher] No JSearch API key — using placeholder data")
        return [f"Sample job description for {job_role} requiring strong technical skills."]

    try:
        async with httpx.AsyncClient(timeout=15) as client:
            response = await client.get(
                "https://jsearch.p.rapidapi.com/search",
                headers={"X-RapidAPI-Key": settings.jsearch_api_key, "X-RapidAPI-Host": "jsearch.p.rapidapi.com"},
                params={"query": f"{job_role} India", "num_pages": "1", "date_posted": "week"},
            )
            response.raise_for_status()
            data = response.json()

        jds = []
        for job in data.get("data", [])[:count]:
            desc = job.get("job_description", "")[:800]  # Limit per JD to save tokens
            if desc:
                jds.append(desc)

        _redis.setex(cache_key, CACHE_TTL, json.dumps(jds))
        return jds

    except Exception as e:
        logger.error(f"[JobFetcher] API call failed: {e}")
        return []
