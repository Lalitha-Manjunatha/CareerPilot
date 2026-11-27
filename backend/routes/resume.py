"""
CareerPilot – Resume Analysis Routes
Handles PDF upload, text extraction, and AI analysis.
"""
from fastapi import APIRouter, Depends, UploadFile, File, HTTPException

from auth import get_current_user
from models import User
from schemas import ResumeAnalysisResponse
from services.resume_service import extract_text_from_pdf
from services.ai_service import analyze_resume

router = APIRouter(prefix="/resume", tags=["Resume"])


@router.post("/analyze", response_model=ResumeAnalysisResponse)
async def analyze_resume_endpoint(
    file: UploadFile = File(...),
    current_user: User = Depends(get_current_user),
):
    """
    Upload a PDF resume and get AI-powered analysis.
    
    Steps:
    1. Extract text from PDF using PyMuPDF
    2. Send text to Gemini AI for analysis
    3. Return structured results
    """
    # Step 1: Extract text from PDF
    resume_text = await extract_text_from_pdf(file)

    # Step 2: AI Analysis
    try:
        result = await analyze_resume(resume_text)
    except RuntimeError as e:
        raise HTTPException(status_code=503, detail=str(e))

    return result
