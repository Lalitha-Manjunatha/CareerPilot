"""
CareerPilot – Resume Service
Handles PDF text extraction using PyMuPDF (fitz).
"""
import fitz  # PyMuPDF
from fastapi import HTTPException, UploadFile

MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024  # 5 MB
ALLOWED_MIME_TYPES = {"application/pdf", "application/octet-stream", "binary/octet-stream"}


async def extract_text_from_pdf(file: UploadFile) -> str:
    """
    Extract all text from an uploaded PDF resume.
    
    What this does:
    1. Validates file type (must be PDF)
    2. Validates file size (max 5 MB)
    3. Uses PyMuPDF to extract text from every page
    4. Returns the full text as a single string
    
    Raises HTTPException on any validation or extraction error.
    """
    # ── File type validation ──
    filename = file.filename or ""
    content_type = file.content_type or ""

    if not filename.lower().endswith(".pdf") and content_type not in ALLOWED_MIME_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only PDF files are accepted. Please upload a .pdf file.",
        )

    # ── Read file bytes ──
    contents = await file.read()

    # ── Size validation ──
    if len(contents) == 0:
        raise HTTPException(status_code=400, detail="The uploaded file is empty.")

    if len(contents) > MAX_FILE_SIZE_BYTES:
        size_mb = len(contents) / (1024 * 1024)
        raise HTTPException(
            status_code=400,
            detail=f"File is too large ({size_mb:.1f} MB). Maximum allowed size is 5 MB.",
        )

    # ── PDF magic bytes check ──
    if not contents.startswith(b"%PDF"):
        raise HTTPException(
            status_code=400,
            detail="The file does not appear to be a valid PDF. Please check your file.",
        )

    # ── Extract text with PyMuPDF ──
    try:
        doc = fitz.open(stream=contents, filetype="pdf")
        page_texts = []
        for page_num, page in enumerate(doc):
            text = page.get_text("text")
            if text.strip():
                page_texts.append(text)
        doc.close()
        full_text = "\n\n".join(page_texts).strip()
    except fitz.FileDataError:
        raise HTTPException(status_code=400, detail="The PDF file is corrupted or password-protected.")
    except Exception as e:
        raise HTTPException(status_code=400, detail=f"Could not read the PDF: {str(e)}")

    # ── Content validation ──
    if not full_text:
        raise HTTPException(
            status_code=422,
            detail=(
                "No readable text was found in the PDF. "
                "This may be a scanned image-only PDF. "
                "Please use a PDF with selectable text (not a scanned image)."
            ),
        )

    if len(full_text) < 50:
        raise HTTPException(
            status_code=422,
            detail="The PDF contains very little text. Please ensure your resume is not empty.",
        )

    return full_text
