"""
PDF parsing pipeline using pdfplumber.
Handles two-column layouts, extracts structured sections.
Falls back to pytesseract OCR for scanned PDFs.
"""
import re
import logging
from typing import Optional
import httpx
import pdfplumber
import io

logger = logging.getLogger(__name__)

SECTION_HEADERS = {
    "summary": ["summary", "objective", "profile", "about"],
    "experience": ["experience", "work experience", "employment", "work history"],
    "education": ["education", "academic", "qualification"],
    "skills": ["skills", "technical skills", "core competencies", "technologies"],
    "projects": ["projects", "personal projects", "key projects"],
    "certifications": ["certifications", "certificates", "achievements"],
}

async def download_and_parse_pdf(file_url: str) -> dict:
    """Download PDF from URL and extract structured text."""
    async with httpx.AsyncClient(timeout=30) as client:
        response = await client.get(file_url)
        response.raise_for_status()
        pdf_bytes = response.content

    return parse_pdf_bytes(pdf_bytes)

def parse_pdf_bytes(pdf_bytes: bytes) -> dict:
    """Parse PDF bytes into structured resume data."""
    try:
        with pdfplumber.open(io.BytesIO(pdf_bytes)) as pdf:
            pages_text = []
            for page in pdf.pages:
                text = page.extract_text(x_tolerance=3, y_tolerance=3)
                if text:
                    pages_text.append(text)

            full_text = "\n".join(pages_text)

        if len(full_text.strip()) < 100:
            # Scanned PDF — try OCR
            logger.warning("PDF text extraction yielded < 100 chars, attempting OCR")
            full_text = _ocr_pdf(pdf_bytes)

        extraction_quality = min(100, len(full_text.strip()) // 10)
        sections = _extract_sections(full_text)

        return {
            "raw_text": full_text,
            "sections": sections,
            "extraction_quality": extraction_quality,
            "word_count": len(full_text.split()),
        }

    except Exception as e:
        logger.error(f"PDF parsing failed: {e}")
        raise

def _ocr_pdf(pdf_bytes: bytes) -> str:
    """OCR fallback for scanned PDFs."""
    try:
        import pytesseract
        from PIL import Image
        import fitz  # PyMuPDF
        doc = fitz.open(stream=pdf_bytes, filetype="pdf")
        text_parts = []
        for page in doc:
            pix = page.get_pixmap(dpi=200)
            img = Image.frombytes("RGB", [pix.width, pix.height], pix.samples)
            text_parts.append(pytesseract.image_to_string(img))
        return "\n".join(text_parts)
    except Exception as e:
        logger.error(f"OCR failed: {e}")
        return ""

def _extract_sections(text: str) -> dict:
    """Regex-based section extraction."""
    lines = text.split("\n")
    sections: dict = {k: [] for k in SECTION_HEADERS}
    current_section = None

    for line in lines:
        stripped = line.strip().lower()
        matched = False
        for section, keywords in SECTION_HEADERS.items():
            if any(kw in stripped for kw in keywords) and len(stripped) < 40:
                current_section = section
                matched = True
                break
        if not matched and current_section:
            clean = line.strip()
            if clean:
                sections[current_section].append(clean)

    return sections
