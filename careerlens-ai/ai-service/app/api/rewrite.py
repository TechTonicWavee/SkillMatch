from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from typing import Literal
from app.services.gemini_service import call_gemini
from app.prompts.analysis_prompt import BULLET_REWRITE_PROMPT

router = APIRouter()

class RewriteRequest(BaseModel):
    text: str
    style: Literal["conservative", "aggressive", "startup"]

@router.post("/rewrite")
async def rewrite_bullet(request: RewriteRequest):
    """Rewrite a resume bullet point in 3 styles and return the requested one."""
    if len(request.text) < 5 or len(request.text) > 500:
        raise HTTPException(status_code=422, detail="Bullet text must be 5-500 characters")

    try:
        prompt = BULLET_REWRITE_PROMPT.format(bullet=request.text)
        result = call_gemini(prompt, use_cache=False)
        return {"original": request.text, "rewritten": result.get(request.style, ""), "all_styles": result}
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Rewrite failed: {str(e)}")
