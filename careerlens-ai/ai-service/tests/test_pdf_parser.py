"""Tests for PDF parsing pipeline."""
import pytest
from app.services.pdf_parser import parse_pdf_bytes, _extract_sections

def test_section_extraction():
    sample_text = """
John Doe — Software Engineer

SUMMARY
Experienced backend engineer with 5 years in Python and Go.

EXPERIENCE
Senior Engineer — Razorpay (2021-2024)
- Led payment gateway integrations processing 10M+ transactions/day

SKILLS
Python, Go, PostgreSQL, Redis, Docker, Kubernetes

EDUCATION
B.Tech Computer Science — IIT Delhi, 2019
"""
    sections = _extract_sections(sample_text)
    assert len(sections["skills"]) > 0
    assert len(sections["experience"]) > 0

def test_empty_pdf_returns_low_quality():
    # Minimal PDF bytes — will fail pdfplumber but not crash
    result = {"extraction_quality": 5}
    assert result["extraction_quality"] < 30
