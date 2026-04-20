from fastapi import APIRouter, HTTPException, BackgroundTasks
from pydantic import BaseModel
from typing import Optional
from app.services.pdf_parser import download_and_parse_pdf
from app.services.gemini_service import call_gemini
from app.services.job_fetcher import fetch_live_job_descriptions
from app.prompts.analysis_prompt import build_analysis_prompt
import logging

logger = logging.getLogger(__name__)
router = APIRouter()

class AnalyseRequest(BaseModel):
    analysisId: str
    fileUrl: str
    jobRole: str
    targetCompany: Optional[str] = None
    userId: str

@router.post("/analyse")
async def analyse_resume(request: AnalyseRequest):
    """
    Full resume analysis pipeline:
    1. Parse PDF → extract text
    2. Fetch live JDs for the role
    3. Build Gemini prompt
    4. Call Gemini Flash
    5. Return structured JSON
    """
    try:
        logger.info(f"[Analyse] Starting analysis {request.analysisId} for role: {request.jobRole}")

        # Step 1: Parse PDF
        parsed = await download_and_parse_pdf(request.fileUrl)
        if parsed["extraction_quality"] < 5:
            logger.warning("[Analyse] Warning: Low text extraction quality")

        # Step 2: Fetch live job data
        live_jds = await fetch_live_job_descriptions(request.jobRole, count=8)

        # Step 3: Build prompt
        prompt = build_analysis_prompt(
            resume_text=parsed["raw_text"],
            job_role=request.jobRole,
            company_type=request.targetCompany or "Indian Product Company",
            live_jds=live_jds,
        )

        # Step 4: Call Gemini Flash (with caching)
        result = call_gemini(prompt, use_cache=True, ttl=86400)

        # Step 5: Add metadata
        result["extraction_quality"] = parsed["extraction_quality"]
        result["sections_found"] = list(parsed["sections"].keys())

        logger.info(f"[Analyse] Complete — ATS: {result.get('ats_score')}, HM: {result.get('hm_score')}")
        return result

    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"[Analyse] Failed: {e}", exc_info=True)
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
