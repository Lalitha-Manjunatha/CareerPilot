"""
CareerPilot – Job Matching Routes
"""
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException

from auth import get_current_user
from models import User
from schemas import JobMatchResponse
from services.resume_service import extract_text_from_pdf
from services.ai_service import match_job

router = APIRouter(prefix="/jobs", tags=["Job Matching"])


@router.post("/match", response_model=JobMatchResponse)
async def match_job_endpoint(
    file: UploadFile = File(...),
    job_description: str = Form(...),
    current_user: User = Depends(get_current_user),
):
    """
    Compare a resume PDF against a job description.
    Returns match score, skill gaps, and recommendations.
    """
    if not job_description.strip():
        raise HTTPException(400, "Job description cannot be empty.")

    # Extract text from PDF
    resume_text = await extract_text_from_pdf(file)

    # AI matching
    try:
        result = await match_job(resume_text, job_description)
    except RuntimeError as e:
        raise HTTPException(503, str(e))

    return result
