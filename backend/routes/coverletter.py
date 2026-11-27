"""
CareerPilot – Cover Letter Generation Routes
"""
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException

from auth import get_current_user
from models import User
from schemas import CoverLetterResponse
from services.resume_service import extract_text_from_pdf
from services.ai_service import generate_cover_letter

router = APIRouter(prefix="/cover-letter", tags=["Cover Letter"])


@router.post("/generate", response_model=CoverLetterResponse)
async def generate_cover_letter_endpoint(
    file: UploadFile = File(...),
    company_name: str = Form(...),
    job_title: str = Form(...),
    job_description: str = Form(...),
    current_user: User = Depends(get_current_user),
):
    """
    Generate a personalized cover letter using the user's resume and job details.
    Only uses actual information from the resume — never invents qualifications.
    """
    if not company_name.strip() or not job_title.strip() or not job_description.strip():
        raise HTTPException(400, "Company name, job title, and job description are all required.")

    # Extract text from PDF
    resume_text = await extract_text_from_pdf(file)

    # Generate cover letter via AI
    try:
        letter = await generate_cover_letter(
            resume_text=resume_text,
            company_name=company_name.strip(),
            job_title=job_title.strip(),
            job_description=job_description.strip(),
        )
    except RuntimeError as e:
        raise HTTPException(503, str(e))

    return {"cover_letter": letter}
