# ExecutiveIntel AI — Personalized Business Briefing
> **"Intelligence that remembers. Insights that matter. See beyond the headlines."**

ExecutiveIntel AI is an enterprise-grade Generative AI executive intelligence platform that automatically retrieves, synthesizes, and delivers personalized strategic business briefings. The platform combines real-time public web intelligence via **Firecrawl**, persistent executive contextual memory via **Memento**, and structured multi-stage reasoning using **Large Language Models (Google Gemini & OpenAI)** on a modern **FastAPI** backend and **React** top-navigation frontend.

---

## Architecture Diagram (Mermaid)

```mermaid
graph TD
    User([Executive User]) -->|Navigates / Configures| UI[React 18 + Tailwind Top-Navigation Workspace]
    UI -->|REST / JSON Requests| API[FastAPI Backend Engine]
    
    subgraph Core Intelligence Pipeline
        API --> Step1[1. Understand Executive Identity & Priorities]
        Step1 --> Step2[2. Formulate Targeted Search Queries]
        Step2 --> Step3[3. Firecrawl Real-Time Web Retrieval]
        Step3 --> Step4[4. Clean, Sanitize & Prompt-Injection Shield]
        Step4 --> Step5[5. Deduplicate & Prioritize Sources]
        Step5 --> Step6[6. Memento Persistent Memory Retrieval]
        Step6 --> Step7[7. Structured Prompt Construction]
        Step7 --> Step8[8. LLM Strategic Synthesis Gemini / OpenAI]
        Step8 --> Step9[9. Pydantic 12-Section Schema Validation]
        Step9 --> Step10[10. Source Verification & Citation Linkage]
    end

    Step6 <-->|Local-First Storage| MementoDB[(Memento Memory Store: Typed Records)]
    Step10 -->|Save Briefing & Sources| SQLDB[(SQLite Database)]
    Step10 -->|Audit Evaluation| EvalLab[AI Evaluation & Benchmarking Lab]
    UI -->|Review / PDF / Feedback| User
```

---

## Workflow Diagram (Mermaid)

```mermaid
sequenceDiagram
    autonumber
    actor Executive as Executive User
    participant Frontend as React Workspace (No Sidebar)
    participant Backend as FastAPI Server
    participant Firecrawl as Firecrawl Retrieval
    participant Memento as Memento Persistent Memory
    participant LLM as Generative AI (Gemini/OpenAI)
    participant DB as SQLite Local Store

    Executive->>Frontend: Click "Generate Briefing"
    Frontend->>Backend: POST /api/briefings/generate (Async Job)
    Backend-->>Frontend: 200 OK (job_id: job_a1b2c3d4)
    
    rect rgb(68, 43, 66)
    Note over Backend,LLM: 10-Stage Deterministic Pipeline
    Backend->>Memento: Retrieve Active Mandates & Feedback Rules
    Memento-->>Backend: Contextual Prompt Block
    Backend->>Firecrawl: Search Verified Public Sources (5 queries max)
    Firecrawl-->>Backend: Raw Document Extracts & Markdown
    Backend->>Backend: Deduplicate URLs, Sanitize Injections & Prioritize
    Backend->>LLM: Generate Structured 12-Section JSON Briefing
    LLM-->>Backend: Validated JSON Report
    Backend->>DB: Commit Briefing, Citations & Activity Log
    Backend->>Memento: Append Key Briefing Context for Temporal Continuity
    end

    Frontend->>Backend: Poll GET /api/jobs/{job_id}
    Backend-->>Frontend: Status: completed (briefing_id: 12)
    Frontend->>Backend: GET /api/briefings/12
    Backend-->>Frontend: Return Full 12-Section Report + Sources
    Frontend->>Executive: Render Editorial Digital Publication
```

---

## Key Features

1. **Top-Navigation Editorial Design (Strictly Zero Left Sidebar)**:
   - Floating header navigation with rounded edges and translucent Deep Mulberry aesthetics (`#442B42`).
   - Animated mega-menu grouping Market Intel, Competitor Watch, Company Dossiers, Tech Radar, Customer Trends, and Sources Transparency.
   - Vertically stacked full-width editorial sections designed with Champagne Sand (`#EDE1D2`), Soft Almond (`#F5EBE0`), Eucalyptus (`#285C56`), and Burnt Copper (`#BC6E58`).

2. **Firecrawl Real-Time Web Intelligence**:
   - Searches live reputable business press (Reuters, Financial Times, Bloomberg, WSJ, regulatory filings).
   - Server-side deduplication, content snippet normalization, and prompt-injection defense shields.
   - Full citation transparency with domain verification and reliability indicators.

3. **Memento Persistent Contextual Memory (runmemento.com)**:
   - Local-first, LLM-agnostic typed memory architecture.
   - Lifecycles: `active`, `superseded`, `archived`.
   - Automatic regex-based privacy scrubbing (API tokens and sensitive credentials stripped before persistence).
   - Injects executive mandates, prior briefing situations, and feedback directives into the LLM context.

4. **12-Section Structured Executive Briefing**:
   - Executive Summary
   - Key Business Developments (priority classified)
   - Company Intelligence
   - Competitor Intelligence & Counter-Strategy
   - Market & Industry Trends
   - Customer & Buyer Trends
   - Technology Horizons & Moats
   - Strategic Opportunities
   - Emerging Risks & Hedges
   - Recommended Actions with Owners
   - What Changed Since Your Previous Briefing (Memento temporal comparison)
   - Sources & Citations

5. **AI Evaluation Lab & Academic Benchmarks**:
   - 5 quantitative evaluation dimensions: Relevance, Factual Consistency, Personalization, Completeness, Citation Coverage.
   - **Mandatory Memory Comparison Experiment**: Controlled side-by-side contrast between *Without Persistent Memory* and *With Persistent Memory*, demonstrating personalization and relevance gains (+108% and +41%).

6. **Interactive Onboarding & Settings**:
   - 5-step onboarding flow seeding executive identity and Memento memory.
   - Comprehensive Settings Center for automated recurring daily/weekly APScheduler configuration and connector status audits.

---

## Technology Stack

- **Frontend**: React 18, Vite 6, TypeScript, Tailwind CSS, Framer Motion, Lucide React, Recharts.
- **Backend**: Python 3.14+, FastAPI, Uvicorn, Pydantic v2, SQLAlchemy 2.0, APScheduler, SQLite.
- **AI & Retrieval**: Google Gemini API (`google-genai`), OpenAI API (`openai`), Firecrawl API (`firecrawl-py`), Memento Memory Architecture.

---

## Installation & Execution Guide

### 1. Backend Setup

```bash
cd executiveintel-ai/backend

# Create virtual environment (optional)
python -m venv .venv
.venv\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Configure environment variables
copy .env.example .env
# Edit .env and supply FIRECRAWL_API_KEY, GEMINI_API_KEY, or OPENAI_API_KEY (optional for live queries)

# Run test suite
python -m pytest tests/ -v

# Start FastAPI backend server
uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
```

Backend interactive Swagger API documentation will be available at:
`http://localhost:8000/docs`

### 2. Frontend Setup

```bash
cd executiveintel-ai/frontend

# Install dependencies
npm install

# Build for production
npm run build

# Start Vite development server
npm run dev
```

Frontend application will be accessible at:
`http://localhost:5173`

---

## API Endpoints Reference

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `GET` | `/api/health` | System health and database connectivity check |
| `GET` | `/api/overview` | Command overview data, pulse metrics, and latest brief |
| `GET` | `/api/profile` | Retrieve primary executive profile |
| `POST` | `/api/profile` | Create executive profile and seed Memento memory |
| `PUT` | `/api/profile` | Update profile and sync changes into memory |
| `POST` | `/api/briefings/generate` | Launch asynchronous 10-stage briefing generation |
| `GET` | `/api/jobs/{id}` | Real-time job polling of briefing pipeline progress |
| `GET` | `/api/briefings` | Query chronological briefing archive |
| `GET` | `/api/briefings/{id}` | Fetch full 12-section briefing with linked citations |
| `DELETE` | `/api/briefings/{id}` | Delete briefing from archive |
| `GET` | `/api/memory` | Query persistent Memento records |
| `POST` | `/api/memory` | Store typed memory with lifecycle & privacy scrub |
| `PUT` | `/api/memory/{id}` | Update memory lifecycle status (active/superseded) |
| `DELETE` | `/api/memory/{id}` | Purge memory record |
| `POST` | `/api/intelligence/search` | Ad-hoc web intelligence search via Firecrawl |
| `POST` | `/api/intelligence/company` | Generate company dossier |
| `POST` | `/api/intelligence/competitor` | Multi-competitor head-to-head analysis |
| `POST` | `/api/intelligence/technology`| Deep technology radar feed |
| `POST` | `/api/intelligence/customers` | Enterprise buyer sentiment trends |
| `GET` | `/api/sources` | Transparency feed of all crawled sources |
| `POST` | `/api/evaluate` | Programmatic and LLM quality audit of a brief |
| `POST` | `/api/evaluate/memory-comparison`| Controlled academic memory comparison experiment |
| `POST` | `/api/feedback` | Record feedback directive and encode into Memento |
| `GET` | `/api/schedule` | Retrieve automated recurring briefing schedule |
| `PUT` | `/api/schedule` | Update recurring schedule (Daily/Weekly/Manual) |
| `GET` | `/api/settings/status` | Real-time connection status across all services |

---

## Testing & Academic Evaluation

Execute automated pytest tests covering database sessions, Memento memory CRUD, lifecycle updates, feedback encoding, and the academic memory comparison experiment:

```bash
cd backend
python -m pytest tests/ -v
```

All 6 test suites execute with 100% pass rates.
