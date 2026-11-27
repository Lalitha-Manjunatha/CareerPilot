"""
CareerPilot – Application Tracker Routes
Full CRUD for job/internship applications.
"""
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session

from database import get_db
from models import User, Application
from schemas import (
    ApplicationCreate, ApplicationUpdate, ApplicationStatusPatch,
    ApplicationResponse, ApplicationStatsResponse
)
from auth import get_current_user

router = APIRouter(prefix="/applications", tags=["Applications"])


@router.get("", response_model=List[ApplicationResponse])
def list_applications(
    limit: Optional[int] = Query(None, ge=1, le=200),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """List all applications for the current user, newest first."""
    query = (
        db.query(Application)
        .filter(Application.user_id == current_user.id)
        .order_by(Application.created_at.desc())
    )
    if limit:
        query = query.limit(limit)
    return query.all()


@router.post("", response_model=ApplicationResponse, status_code=201)
def create_application(
    payload: ApplicationCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Create a new application entry."""
    app = Application(
        user_id=current_user.id,
        **payload.model_dump(),
    )
    db.add(app)
    db.commit()
    db.refresh(app)
    return app


@router.get("/stats", response_model=ApplicationStatsResponse)
def get_stats(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Return dashboard statistics for the current user."""
    apps = db.query(Application).filter(Application.user_id == current_user.id).all()
    
    status_counts = {
        "Saved": 0,
        "Applied": 0,
        "Interview": 0,
        "Offer": 0,
        "Rejected": 0,
    }
    for app in apps:
        if app.status in status_counts:
            status_counts[app.status] += 1

    return {"total": len(apps), "status_counts": status_counts}


@router.get("/{app_id}", response_model=ApplicationResponse)
def get_application(
    app_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Get a single application by ID."""
    app = _get_app_or_404(app_id, current_user.id, db)
    return app


@router.put("/{app_id}", response_model=ApplicationResponse)
def update_application(
    app_id: int,
    payload: ApplicationUpdate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Replace all fields of an application (full update)."""
    app = _get_app_or_404(app_id, current_user.id, db)

    update_data = payload.model_dump(exclude_none=True)
    for field, value in update_data.items():
        setattr(app, field, value)

    db.commit()
    db.refresh(app)
    return app


@router.patch("/{app_id}", response_model=ApplicationResponse)
def patch_application_status(
    app_id: int,
    payload: ApplicationStatusPatch,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Quick-update just the status of an application."""
    app = _get_app_or_404(app_id, current_user.id, db)
    app.status = payload.status
    db.commit()
    db.refresh(app)
    return app


@router.delete("/{app_id}", status_code=204)
def delete_application(
    app_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    """Delete an application."""
    app = _get_app_or_404(app_id, current_user.id, db)
    db.delete(app)
    db.commit()


# ── Helper ──
def _get_app_or_404(app_id: int, user_id: int, db: Session) -> Application:
    app = db.query(Application).filter(
        Application.id == app_id,
        Application.user_id == user_id,
    ).first()
    if not app:
        raise HTTPException(404, "Application not found.")
    return app
