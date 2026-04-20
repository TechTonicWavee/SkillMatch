from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Optional
from app.services.gemini_service import call_gemini_creative
from app.prompts.analysis_prompt import COVER_LETTER_PROMPT

router = APIRouter()

class CoverLetterRequest(BaseModel):
    jobRole: str
    targetCompany: Optional[str] = "the company"
    resumeSummary: Optional[str] = ""
    skills: Optional[list[str]] = []
    atsScore: Optional[int] = None

@router.post("/cover-letter")
async def generate_cover_letter(request: CoverLetterRequest):
    """Generate a tailored cover letter from resume + role context."""
    try:
        prompt = COVER_LETTER_PROMPT.format(
            job_role=request.jobRole,
            company=request.targetCompany,
            resume_summary=request.resumeSummary,
            skills=", ".join(request.skills or []),
            ats_score=request.atsScore or "N/A",
        )
        cover_letter = call_gemini_creative(prompt)
        return {"coverLetter": cover_letter}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Cover letter generation failed: {str(e)}")
