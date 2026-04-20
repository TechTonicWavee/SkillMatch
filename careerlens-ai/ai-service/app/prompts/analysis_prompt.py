"""
Master Gemini Flash analysis prompt.
Builds structured prompt combining resume text + job role + live JD data.
Returns JSON matching the analysis schema.
"""

ANALYSIS_SYSTEM = """You are an expert ATS system and senior technical recruiter with 15 years of experience
in the Indian tech industry. Analyse the resume strictly and return ONLY valid JSON.
No explanations, no markdown, no text outside the JSON object."""

def build_analysis_prompt(
    resume_text: str,
    job_role: str,
    company_type: str = "Indian Product Company",
    live_jds: list[str] | None = None,
    year: int = 2025,
) -> str:
    jd_section = ""
    if live_jds:
        jd_excerpts = "\n---\n".join(live_jds[:5])  # Max 5 JDs to stay in token budget
        jd_section = f"\nLIVE JOB DESCRIPTIONS (fetched today):\n{jd_excerpts}\n"

    return f"""{ANALYSIS_SYSTEM}

CONTEXT:
- Target Job Role: {job_role}
- Target Company Type: {company_type}
- Current Year: {year}
{jd_section}
RESUME TEXT:
{resume_text[:4000]}

RETURN THIS EXACT JSON SCHEMA (all fields required):
{{
  "ats_score": <integer 0-100>,
  "hm_score": <integer 0-100>,
  "personality_fingerprint": <string — what candidate archetype this resume signals>,
  "missing_skills": [
    {{"skill": <string>, "demand_pct": <integer>, "priority": "high|medium|low", "salary_impact_inr": <integer>}}
  ],
  "red_flags": [
    {{"type": <string>, "description": <string>, "severity": "high|medium|low"}}
  ],
  "suggestions": [
    {{"section": <string>, "original": <string>, "rewritten": <string>, "type": "bullet|summary|formatting"}}
  ],
  "salary_range_before": {{"min": <integer INR>, "max": <integer INR>, "currency": "INR"}},
  "salary_range_after": {{"min": <integer INR>, "max": <integer INR>, "currency": "INR"}},
  "roadmap": [
    {{"skill": <string>, "week": <1|2|3>, "resources": [<url string>]}}
  ]
}}

Return ONLY valid JSON. No markdown, no explanation, no preamble."""


BULLET_REWRITE_PROMPT = """You are a professional resume writer.
Rewrite the following resume bullet point in 3 styles.
Return ONLY valid JSON.

Original bullet: {bullet}

JSON schema:
{{
  "conservative": <professionally rewritten, formal tone>,
  "aggressive": <impact-focused, strong metrics, confident>,
  "startup": <action-oriented, growth mindset, modern language>
}}"""


COVER_LETTER_PROMPT = """Write a compelling, concise cover letter (max 300 words) for this candidate.
Job Role: {job_role}
Company: {company}
Resume summary: {resume_summary}
Key skills: {skills}
ATS score: {ats_score}/100

Write in first person. Professional yet warm tone. Focus on value delivered.
Do NOT use generic phrases like "I am writing to express my interest"."""
