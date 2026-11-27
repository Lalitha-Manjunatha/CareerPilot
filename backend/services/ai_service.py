"""
CareerPilot – AI Service
All Gemini API interactions live here.
"""
import json
import re

import google.generativeai as genai
from fastapi import HTTPException

from config import settings


def _get_model():
    """Initialize and return the Gemini Flash model."""
    if not settings.GEMINI_API_KEY or settings.GEMINI_API_KEY == "your_gemini_api_key_here":
        raise HTTPException(
            status_code=503,
            detail=(
                "AI features require a Gemini API key. "
                "Add GEMINI_API_KEY to your backend/.env file. "
                "Get a free key at https://aistudio.google.com/app/apikey"
            ),
        )
    genai.configure(api_key=settings.GEMINI_API_KEY)
    return genai.GenerativeModel(
        "gemini-1.5-flash",
        generation_config={"temperature": 0.4, "max_output_tokens": 2048},
    )


def _safe_json(text: str) -> dict:
    """
    Extract and parse JSON from a Gemini response.
    Handles markdown code fences like ```json ... ```
    """
    # Strip markdown fences
    match = re.search(r"```(?:json)?\s*([\s\S]*?)```", text)
    if match:
        text = match.group(1)
    text = text.strip()

    # Remove any trailing commas before } or ] which are invalid JSON
    text = re.sub(r",\s*([}\]])", r"\1", text)

    try:
        return json.loads(text)
    except json.JSONDecodeError:
        return {}


def _ensure_list(val, default=None) -> list:
    """Return val if it's a list, else []."""
    return val if isinstance(val, list) else (default or [])


async def analyze_resume(resume_text: str) -> dict:
    """
    Analyze a resume and return structured JSON insight.
    """
    model = _get_model()
    prompt = f"""You are a professional career counselor and resume expert with 10+ years of experience.

Analyze the resume below and return ONLY a valid JSON object with this exact structure:

{{
  "summary": "2-3 sentence professional summary of this candidate",
  "technical_skills": ["list", "of", "technical", "skills"],
  "soft_skills": ["list", "of", "soft", "skills"],
  "education": ["Degree – Institution – Year (if shown)"],
  "experience": ["One-line description of each job/internship/project"],
  "strengths": ["3-5 specific strengths this resume demonstrates"],
  "recommendations": ["3-5 specific, actionable improvements for this resume"]
}}

RULES:
- Extract ONLY information that actually appears in the resume. Never invent details.
- technical_skills: programming languages, frameworks, tools, cloud platforms, databases
- soft_skills: leadership, communication, teamwork, problem-solving, etc.
- Keep each list item concise (under 15 words)
- recommendations must be specific and actionable, not generic advice
- Return ONLY the JSON object, no extra text, no markdown

RESUME TEXT:
{resume_text[:8000]}"""

    try:
        response = model.generate_content(prompt)
        data = _safe_json(response.text)
        return {
            "summary":          data.get("summary", "Resume analyzed. See details below."),
            "technical_skills": _ensure_list(data.get("technical_skills")),
            "soft_skills":      _ensure_list(data.get("soft_skills")),
            "education":        _ensure_list(data.get("education")),
            "experience":       _ensure_list(data.get("experience")),
            "strengths":        _ensure_list(data.get("strengths")),
            "recommendations":  _ensure_list(data.get("recommendations")),
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(503, f"AI analysis failed. Please try again. ({type(e).__name__})")


async def match_job(resume_text: str, job_description: str) -> dict:
    """
    Compare a resume against a job description and return structured match data.
    """
    model = _get_model()
    prompt = f"""You are an expert technical recruiter with deep knowledge of hiring in tech.

Compare the resume below with the job description and return ONLY a valid JSON object:

{{
  "match_score": <integer 0-100>,
  "matching_skills": ["skills found in BOTH resume and JD"],
  "missing_skills": ["skills required in JD but missing from resume"],
  "recommended_skills": ["3-5 extra skills that would strengthen this application"],
  "explanation": "2-3 sentence honest assessment of the match",
  "suggestions": ["3-5 specific, actionable improvements to strengthen this application"]
}}

RULES:
- match_score: be honest. 0 = completely irrelevant, 100 = perfect match.
  Score based on: skill overlap (50%), experience level (25%), education/domain (25%)
- matching_skills: only exact or near-exact matches between resume and JD
- missing_skills: specifically listed requirements from the JD not found in the resume
- recommended_skills: realistic skills to learn that are relevant to this role
- explanation: be constructive, not harsh
- Return ONLY the JSON object, no extra text

RESUME:
{resume_text[:5000]}

JOB DESCRIPTION:
{job_description[:3000]}"""

    try:
        response = model.generate_content(prompt)
        data = _safe_json(response.text)
        raw_score = data.get("match_score", 0)
        score = min(100, max(0, int(raw_score) if str(raw_score).isdigit() else 0))
        return {
            "match_score":        score,
            "matching_skills":    _ensure_list(data.get("matching_skills")),
            "missing_skills":     _ensure_list(data.get("missing_skills")),
            "recommended_skills": _ensure_list(data.get("recommended_skills")),
            "explanation":        data.get("explanation", ""),
            "suggestions":        _ensure_list(data.get("suggestions")),
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(503, f"Job matching failed. Please try again. ({type(e).__name__})")


async def generate_cover_letter(
    resume_text: str,
    company_name: str,
    job_title: str,
    job_description: str,
) -> str:
    """
    Generate a personalized professional cover letter.
    Only uses actual resume content — never invents experience.
    """
    model = _get_model()
    prompt = f"""You are a professional career coach writing a cover letter on behalf of a job applicant.

COMPANY: {company_name}
ROLE: {job_title}

JOB DESCRIPTION HIGHLIGHTS:
{job_description[:1500]}

APPLICANT'S RESUME:
{resume_text[:4000]}

Write a professional, compelling cover letter with these requirements:
1. Address: "Dear Hiring Manager," or "Dear {company_name} Team,"
2. Opening paragraph: Express genuine interest in the role and company
3. Middle paragraph(s): Match 2-3 specific resume experiences/skills to the JD requirements
4. Closing paragraph: Clear call-to-action and thank you
5. Sign off: "Sincerely," followed by a blank line for signature

STRICT RULES:
- ONLY reference skills, projects, and experience that exist in the resume
- Do NOT invent metrics, achievements, or experiences not in the resume
- Do NOT include "[Your Name]", dates, or address headers — just the letter body
- Tone: confident, professional, enthusiastic but not over-the-top
- Length: 3-4 paragraphs, approximately 250-350 words
- Do NOT use buzzwords like "synergy" or "leverage" excessively

Write the cover letter now:"""

    try:
        response = model.generate_content(prompt)
        letter = response.text.strip()
        # Remove any accidental markdown
        letter = re.sub(r"^```\w*\n?", "", letter)
        letter = re.sub(r"\n?```$", "", letter)
        return letter.strip()
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(503, f"Cover letter generation failed. Please try again. ({type(e).__name__})")
