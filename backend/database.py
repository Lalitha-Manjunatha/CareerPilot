"""
CareerPilot – Database Setup
Uses SQLAlchemy with SQLite. Creates tables automatically on first run.
"""
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, DeclarativeBase

from config import settings

# SQLite engine — check_same_thread=False is required for SQLite with FastAPI
engine = create_engine(
    settings.DATABASE_URL,
    connect_args={"check_same_thread": False},
)

# Session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


# Base class all models inherit from
class Base(DeclarativeBase):
    pass


def get_db():
    """FastAPI dependency — yields a DB session and closes it after the request."""
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    """Create all tables. Called on startup."""
    # Import models so SQLAlchemy knows about them
    from models import User, Resume, Application, CoverLetterRecord  # noqa: F401
    Base.metadata.create_all(bind=engine)
