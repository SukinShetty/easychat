# EasyChat — Admin‑Only White‑Label Chatbot Platform

Professional white‑label AI chatbot service. Create and manage customized chatbot widgets for clients with reasoning, memory, and multi‑agent capabilities powered by an Agno‑based backend and a Next.js frontend.

- TypeScript + Next.js 14 (App Router)
- Python FastAPI backend (Agno integration)
- MongoDB + Chroma vector DB, optional Firecrawl

Note: The previous README had encoding artifacts. This version is cleaned and condensed.

## What Makes EasyChat Special

- Admin‑managed, client‑specific AI solutions (white‑label branding)
- Advanced reasoning, persistent memory, and multi‑agent teams
- Simple widget embedding (script/iframe/bubble)
- Recurring revenue model for agencies/partners

## Core Features

- Admin dashboard: manage clients, chatbots, analytics
- Knowledge base: upload docs and crawl sites; vector search via Chroma
- AI: reasoning, memory, optional team coordination (finance/booking/research)
- Auth + isolation: per‑client data separation; CORS for widgets

## Architecture

- Frontend: Next.js app in `app/` with API routes under `app/api/*`
- Backend: FastAPI server in `agno_backend/` with Agno agents (optional)
- Services: `lib/services/*` for DB, AI, Agno, vectors, crawling

## Prerequisites

- Node.js 18+
- Python 3.11+
- MongoDB (local or Atlas)
- Chroma DB (Docker recommended)
- API keys as needed: OpenAI/Anthropic/Firecrawl

## Quick Start (Dev)

```bash
# Frontend
npm install
npm run dev

# Backend (separate terminal)
cd agno_backend
python -m venv venv
# Windows PowerShell: .\venv\Scripts\Activate.ps1
# macOS/Linux: source venv/bin/activate
pip install -r requirements.txt
python agno_server.py
```

Chroma (optional):

```bash
docker run -p 8000:8000 chromadb/chroma
```

## Environment

Create `.env.local` in the project root (Next.js) and a `.env` for the backend as needed:

```
MONGODB_URI=mongodb://localhost:27017/easychat
AGNO_BACKEND_URL=http://localhost:8000
OPENAI_API_KEY=...
ANTHROPIC_API_KEY=...
```

## Widget Embed

Recommended script embed (served by Next.js):

```html
<script
  src="https://your-domain.com/api/widget/script.js"
  async
  data-chatbot-id="YOUR_BOT_ID"
  data-position="bottom-right"
></script>
```

## Status

- Frontend and service layer are scaffolded and runnable in dev.
- Backend now has safe fallbacks so `/health` and `/chat` work without full Agno setup.
- See `lib/services/agno-service.ts` for frontend ↔ backend integration details.

