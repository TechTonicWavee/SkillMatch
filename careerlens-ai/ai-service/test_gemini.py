from app.config import settings
from app.services.gemini_service import call_gemini

try:
    print("Calling Gemini...")
    res = call_gemini('{"message": "Return ok"}', use_cache=False)
    print("Success:", res)
except Exception as e:
    print(f"ERROR: {e}")
