# CareerLens AI — Resume Intelligence Platform

A full-stack AI-powered resume analysis platform using **Gemini Flash**, live job market data, and ATS scoring.

## Project Structure

```
careerlens-ai/
├── frontend/        # Next.js 14 (App Router) + TypeScript + Tailwind
├── backend/         # Node.js + Express + Prisma + PostgreSQL
├── ai-service/      # Python FastAPI — Gemini + pdfplumber + LangChain
└── .github/         # CI/CD GitHub Actions
```

## Quick Start

### 1. Clone & Install

```bash
# Frontend
cd frontend && npm install

# Backend
cd backend && npm install
npx prisma generate
npx prisma migrate dev

# AI Service
cd ai-service
python -m venv venv
source venv/bin/activate   # Windows: venv\Scripts\activate
pip install -r requirements.txt
```

### 2. Environment Variables

Copy all `.env.example` files and fill in your keys:
```bash
cp frontend/.env.example frontend/.env.local
cp backend/.env.example backend/.env
cp ai-service/.env.example ai-service/.env
```

### 3. Run All Services

```bash
# Terminal 1 — Frontend (http://localhost:3000)
cd frontend && npm run dev

# Terminal 2 — Backend (http://localhost:4000)
cd backend && npm run dev

# Terminal 3 — AI Service (http://localhost:8000)
cd ai-service && uvicorn app.main:app --reload --port 8000

# Terminal 4 — Redis (required for job queue + caching)
redis-server
```

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | Next.js 14, TypeScript, Tailwind CSS, shadcn/ui |
| Backend | Node.js, Express, Prisma ORM, PostgreSQL, BullMQ |
| AI Layer | Python FastAPI, Gemini Flash API, pdfplumber, LangChain |
| Cache | Redis (Upstash in prod) |
| File Storage | Cloudinary |
| Auth | JWT + bcrypt |
| Email | Resend |
| Deploy | Vercel (frontend) + Railway (backend + AI service) |

## API Keys Needed

- `GEMINI_API_KEY` — Google AI Studio (Gemini Flash)
- `HUGGINGFACE_API_TOKEN` — HuggingFace (supplementary NLP)
- `CLOUDINARY_*` — File storage for resume PDFs
- `DATABASE_URL` — PostgreSQL connection string
- `REDIS_URL` — Redis connection string
- `JSEARCH_API_KEY` — RapidAPI JSearch for live job data
- `RESEND_API_KEY` — Email service

## Gemini Flash Note

This project uses `gemini-1.5-flash` for all AI operations to stay within free tier limits.
Token budgets are enforced per call. Responses are cached (hash-based, 24hr TTL).
