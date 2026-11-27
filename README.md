# CareerPilot – AI-Powered Job & Internship Assistant

A full-stack web application built with **React + FastAPI + Google Gemini AI** to help students and fresh graduates manage their career journey.

---

## 🚀 Quick Start

### Prerequisites
- **Node.js** v18+ (you have v24 ✅)
- **Python 3.12** (installed ✅)
- **Google Gemini API Key** (free at [aistudio.google.com](https://aistudio.google.com/app/apikey))

---

## 📁 Project Structure

```
CareerPilot/
├── frontend/              ← React + Vite + Tailwind CSS
│   ├── src/
│   │   ├── pages/         ← All page components
│   │   ├── layouts/       ← Dashboard layout with sidebar
│   │   ├── context/       ← Auth & App state management
│   │   └── utils/         ← API utility
│   └── package.json
│
├── backend/               ← FastAPI + SQLite + Gemini AI
│   ├── main.py            ← App entry point
│   ├── models.py          ← Database models
│   ├── schemas.py         ← Request/response shapes
│   ├── auth.py            ← JWT authentication
│   ├── config.py          ← Settings & environment vars
│   ├── database.py        ← SQLite setup
│   ├── routes/            ← API route handlers
│   └── services/          ← AI & PDF processing logic
│
├── start-backend.bat      ← One-click backend start
└── start-frontend.bat     ← One-click frontend start
```

---

## ⚙️ Setup Instructions

### Step 1 – Backend Setup

```bash
cd backend

# 1. Copy the example env file
copy .env.example .env

# 2. Edit .env — add your Gemini API key
notepad .env

# 3. Install Python packages
pip install -r requirements.txt

# 4. Start the backend
python -m uvicorn main:app --reload --port 8000
```

The API will be available at `http://localhost:8000`  
Swagger docs at `http://localhost:8000/api/docs`

### Step 2 – Frontend Setup

```bash
cd frontend

# Install dependencies (already done)
npm install

# Start the dev server
npm run dev
```

The app will open at `http://localhost:5173`

---

## 🔑 Getting Your Gemini API Key

1. Go to [Google AI Studio](https://aistudio.google.com/app/apikey)
2. Sign in with your Google account
3. Click **"Create API Key"**
4. Copy the key
5. Paste it in `backend/.env` as `GEMINI_API_KEY=your_key_here`

The key is **completely free** for development use.

---

## 🌟 Features (Milestone 1)

| Feature | Status |
|---------|--------|
| Landing Page | ✅ Complete |
| Login / Signup | ✅ Complete |
| Dashboard with charts | ✅ Complete |
| Sidebar navigation | ✅ Complete |
| Resume Analyzer (UI) | ✅ Complete |
| Job Matcher (UI) | ✅ Complete |
| Cover Letter Generator (UI) | ✅ Complete |
| Application Tracker (Full CRUD) | ✅ Complete |
| Settings page | ✅ Complete |
| FastAPI backend | ✅ Complete |
| SQLite database | ✅ Complete |
| JWT Authentication | ✅ Complete |
| AI Integration (Gemini) | ✅ Complete |
| PDF text extraction | ✅ Complete |

---

## 🛠️ Tech Stack

**Frontend:** React 19, Vite, Tailwind CSS v4, Lucide React, Recharts, React Router v7  
**Backend:** Python 3.12, FastAPI, SQLAlchemy, SQLite  
**AI:** Google Gemini 1.5 Flash  
**PDF:** PyMuPDF (fitz)  
**Auth:** JWT (python-jose) + bcrypt (passlib)

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/signup` | Create account |
| POST | `/api/auth/login` | Login & get token |
| GET | `/api/auth/me` | Get current user |
| POST | `/api/resume/analyze` | Analyze PDF resume |
| POST | `/api/jobs/match` | Match resume to job |
| POST | `/api/cover-letter/generate` | Generate cover letter |
| GET | `/api/applications` | List all applications |
| POST | `/api/applications` | Add application |
| PUT | `/api/applications/{id}` | Update application |
| DELETE | `/api/applications/{id}` | Delete application |
| GET | `/api/applications/stats` | Dashboard statistics |
| GET | `/api/health` | Health check |

---

## 🔒 Security Notes

- Never commit `.env` to Git (it's in `.gitignore`)
- Change `SECRET_KEY` to a random value in production
- Gemini API key stays server-side only
- Passwords are hashed with bcrypt
- JWT tokens expire after 7 days

---

Built with ❤️ for students by students.
