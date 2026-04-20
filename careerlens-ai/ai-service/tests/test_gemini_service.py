"""Tests for Gemini service — mock API calls."""
import pytest
from unittest.mock import patch, MagicMock
from app.services.gemini_service import _count_tokens, _cache_key

def test_token_counting():
    text = "This is a test resume with some skills and experience listed."
    count = _count_tokens(text)
    assert count > 0
    assert count < 100

def test_cache_key_deterministic():
    key1 = _cache_key("same prompt")
    key2 = _cache_key("same prompt")
    assert key1 == key2

def test_cache_key_unique():
    key1 = _cache_key("prompt A")
    key2 = _cache_key("prompt B")
    assert key1 != key2
