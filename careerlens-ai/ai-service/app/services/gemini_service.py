"""
Gemini Flash service — all AI calls go through here.
Uses the new google-genai SDK (google.generativeai is deprecated).
Token budgets enforced. Caching via Redis. Structured JSON output.
HuggingFace Inference API as automatic fallback on quota/rate-limit errors.
"""
import json
import hashlib
import logging
from typing import Any

from google import genai
from google.genai import types as genai_types
import tiktoken
import redis as redis_client
import httpx

from app.config import settings

logger = logging.getLogger(__name__)

# ── Gemini Client (new SDK) ──────────────────────────────────────────────────
_client = genai.Client(api_key=settings.gemini_api_key)

# ── Redis cache ──────────────────────────────────────────────────────────────
try:
    _redis = redis_client.from_url(settings.redis_url, decode_responses=True)
    _redis.ping()
    logger.info("[Redis] Connected successfully")
except Exception as exc:
    logger.warning(f"[Redis] Connection failed ({exc}), caching disabled")
    _redis = None

# ── Helpers ──────────────────────────────────────────────────────────────────

_RATE_LIMIT_CODES = {429, 503}
_QUOTA_STRINGS = ("quota", "rate limit", "resource exhausted", "resourceexhausted")


def _count_tokens(text: str) -> int:
    """Approximate token count using tiktoken cl100k_base."""
    try:
        enc = tiktoken.get_encoding("cl100k_base")
        return len(enc.encode(text))
    except Exception:
        return len(text) // 4


def _cache_key(prompt: str) -> str:
    return f"gemini:cache:{hashlib.sha256(prompt.encode()).hexdigest()}"


def _is_quota_error(exc: Exception) -> bool:
    """Check whether an exception signals a Gemini quota / rate-limit issue."""
    msg = str(exc).lower()
    return any(s in msg for s in _QUOTA_STRINGS)


# ── HuggingFace fallback ────────────────────────────────────────────────────

def _call_huggingface(prompt: str, max_tokens: int = 2000) -> str:
    """
    Call HuggingFace Inference API as a fallback.
    Uses Mistral-7B-Instruct (free tier compatible).
    Returns raw text — caller is responsible for JSON parsing.
    """
    if not settings.huggingface_api_token:
        raise RuntimeError("HuggingFace API token not configured and Gemini is unavailable")

    model_id = "mistralai/Mistral-7B-Instruct-v0.2"
    url = f"https://api-inference.huggingface.co/models/{model_id}"

    payload = {
        "inputs": f"<s>[INST] {prompt} [/INST]",
        "parameters": {
            "max_new_tokens": max_tokens,
            "temperature": 0.2,
            "return_full_text": False,
        },
    }

    with httpx.Client(timeout=90) as client:
        resp = client.post(
            url,
            json=payload,
            headers={"Authorization": f"Bearer {settings.huggingface_api_token}"},
        )
        resp.raise_for_status()
        data = resp.json()

    if isinstance(data, list) and data:
        return data[0].get("generated_text", "")
    return str(data)


# ── Core Gemini call ────────────────────────────────────────────────────────

def call_gemini(
    prompt: str,
    use_cache: bool = True,
    ttl: int = 86400,
) -> dict[str, Any]:
    """
    Call Gemini Flash with caching and automatic HuggingFace fallback.
    - Checks token budget before calling
    - Returns parsed JSON dict
    - Caches result for *ttl* seconds (default 24 h)
    """
    token_count = _count_tokens(prompt)
    logger.info(f"[Gemini] Token count: {token_count}")

    if token_count > settings.max_input_tokens:
        raise ValueError(
            f"Prompt too long: {token_count} tokens (max {settings.max_input_tokens})"
        )

    # ── Check cache ──────────────────────────────────────────────────────
    cache_k = _cache_key(prompt)
    if use_cache and _redis:
        try:
            cached = _redis.get(cache_k)
            if cached:
                logger.info("[Gemini] Cache HIT")
                return json.loads(cached)
        except Exception:
            pass  # Redis down — continue without cache

    # ── Try Gemini Flash ─────────────────────────────────────────────────
    raw_text: str | None = None
    used_fallback = False

    try:
        logger.info("[Gemini] Calling Gemini Flash API…")
        response = _client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config=genai_types.GenerateContentConfig(
                temperature=0.2,
                max_output_tokens=settings.max_output_tokens,
                response_mime_type="application/json",
            ),
        )
        raw_text = response.text
    except Exception as exc:
        if _is_quota_error(exc):
            logger.warning(f"[Gemini] Quota/rate-limit error: {exc}. Switching to HuggingFace fallback…")
        else:
            logger.error(f"[Gemini] Unexpected error: {exc}")
            raise

    # ── HuggingFace fallback path ────────────────────────────────────────
    if raw_text is None:
        try:
            logger.info("[HuggingFace] Calling fallback model…")
            raw_text = _call_huggingface(prompt)
            used_fallback = True
        except Exception as hf_exc:
            logger.error(f"[HuggingFace] Fallback also failed: {hf_exc}")
            raise RuntimeError("Both Gemini and HuggingFace calls failed") from hf_exc

    # ── Parse JSON ───────────────────────────────────────────────────────
    try:
        result = json.loads(raw_text)
    except json.JSONDecodeError:
        # Strip markdown fences if present
        cleaned = raw_text.strip()
        if cleaned.startswith("```"):
            cleaned = cleaned.split("\n", 1)[-1]
        if cleaned.endswith("```"):
            cleaned = cleaned.rsplit("```", 1)[0]
        cleaned = cleaned.strip()
        try:
            result = json.loads(cleaned)
        except json.JSONDecodeError:
            if not used_fallback:
                # Retry once with stricter instruction
                retry_prompt = (
                    prompt
                    + "\n\nCRITICAL: Your previous response was not valid JSON. "
                    "Return ONLY valid JSON, no other text."
                )
                try:
                    retry_resp = _client.models.generate_content(
                        model=settings.gemini_model,
                        contents=retry_prompt,
                        config=genai_types.GenerateContentConfig(
                            temperature=0.1,
                            max_output_tokens=settings.max_output_tokens,
                            response_mime_type="application/json",
                        ),
                    )
                    result = json.loads(retry_resp.text)
                except Exception as retry_exc:
                    logger.error(f"[Gemini] Retry also failed: {retry_exc}")
                    raise
            else:
                raise

    # ── Cache result ─────────────────────────────────────────────────────
    if use_cache and _redis:
        try:
            _redis.setex(cache_k, ttl, json.dumps(result))
            logger.info(f"[Cache] Result cached for {ttl}s")
        except Exception:
            pass

    return result


def call_gemini_creative(prompt: str) -> str:
    """
    For creative tasks (cover letters, bullet rewrites) — returns plain text.
    Falls back to HuggingFace on quota errors.
    """
    try:
        response = _client.models.generate_content(
            model=settings.gemini_model,
            contents=prompt,
            config=genai_types.GenerateContentConfig(
                temperature=0.7,
                max_output_tokens=settings.max_output_tokens,
            ),
        )
        return response.text
    except Exception as exc:
        if _is_quota_error(exc):
            logger.warning("[Gemini] Quota error on creative call, using HuggingFace…")
            return _call_huggingface(prompt, max_tokens=settings.max_output_tokens)
        raise
