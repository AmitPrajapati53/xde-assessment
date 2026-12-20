# XDE Studios — Full Stack Intern Take-Home Assessment: Master Plan & Complete Working Blueprint

> **Source Document:** `Full Stack Intern Take-Home Assessment XDE Studios.pdf` (7 pages)  
> **Target App:** **Mood Board** (Part B) + **Aptitude Test** (Part A, closed-book)  
> **Hard Deadline:** **Monday, 21 Dec 2026, 6:00 PM IST** (Late submissions are not reviewed; partial submissions are.)  
> **Budget:** **₹0 / $0 (100% Free-Tier Stack)** — Python + FastAPI + React + PostgreSQL

---

## 1. Assessment Overview & Rules (Everything in the PDF)

| Part | Format | Time | Weight | Rules |
| :--- | :--- | :--- | :--- | :--- |
| **Part A: Aptitude & Fundamentals** | 15 MCQs (1 mark each, no negative marking) + 2 short answers (~5 lines each) | 40 min, one uninterrupted sitting | **15%** | **CLOSED-BOOK:** No search, no AI tools, no running code. Keep your own timer. |
| **Part B: Build "Mood Board"** | Full-stack web app, deployed live | 2 days effort (3 days max) | **85%** | Docs, Stack Overflow, and AI tools allowed **if disclosed in `README.md`**. You must be able to explain and extend every line live in the in-person interview. |

### Key Ground Rules
1. Individual work only — do not share code or answers.
2. **A working, deployed, simple app beats an ambitious broken one.** Do not over-build.
3. No late submissions. Partial submissions are reviewed, so always push and deploy working milestones early.
4. **In-person interview (Baner, Pune):** You will walk through your code, explain your decisions, and extend the project live.
5. **AI Tool Disclosure:** If you use AI tools for Part B, state honestly which tools you used and for what inside `README.md`.

### Part A — How to Submit (Do This Yourself Without AI!)
- Set a **40-minute timer** and complete Q1–Q15 + S1–S2 completely closed-book (no search, no AI, no running code).
- Save answers in **`APTITUDE.md`** at the **root** of your repository.
- Exact required format:
  - MCQs: `1. B`, `2. C`, ... up to `15. X` (one per line or comma-separated as shown: `1. B, 2. C` — one per line is clean and readable).
  - Short answers: `S1.` and `S2.` (~5 lines each):
    - `S1`: What happens step by step from typing a URL in a browser to seeing a page (include at least one server-side step).
    - `S2`: Describe a real bug that took you >1 hour to fix, how you found it, and what you learned.
- *Reminder: Do NOT ask AI to solve Part A.*

---

## 2. Evaluation Rubric (Where Your Marks Come From)

| Evaluation Area | Weight | What It Means for Our Build |
| :--- | :--- | :--- |
| Core functionality working end-to-end, and deployed | **25%** | Live URL works cleanly in an incognito window for a brand-new user. |
| Backend, API and database design | **20%** | Clean REST API, proper FKs/constraints, validation, status codes (`200, 201, 400, 401, 403, 404, 409`), consistent JSON errors. |
| Part A: aptitude and fundamentals | **15%** | Complete `APTITUDE.md` honestly in 40 mins. |
| Frontend and interactions | **15%** | Clean responsive UI; saving/removing/editing notes updates without full page reload; loading/empty/error states; client-side form validation. |
| Authentication and security basics | **10%** | Hashed passwords, JWT auth, protected routes & endpoints, strict ownership checks (user A cannot access user B's boards/pins), secrets in env vars, CORS configured properly. |
| Git history, README and code hygiene | **10%** | Meaningful incremental commits (not one giant commit), `.env.example`, no committed secrets, thorough `README.md`. |
| Communication and judgement | **5%** | Clear trade-offs, honest about what wasn't finished, realistic scoping, AI disclosure. |

---

## 3. 100% Free-Tier Tech Stack (Python + FastAPI)

This matches the PDF's suggested stack ("React or Next.js, Node.js or FastAPI, and PostgreSQL (Supabase or Neon), deployed on Vercel and Render") and stays **100% free with no credit card required**.

| Layer | Choice | Why | Free Tier Limits |
| :--- | :--- | :--- | :--- |
| **Backend Framework** | **Python 3.11+ & FastAPI** | Fast, automatic Pydantic validation, clean dependency injection, built-in OpenAPI `/docs`, matches XDE stack & Python experience | Open source / Free |
| **ASGI Server** | **Uvicorn** | Standard production server for FastAPI | Open source / Free |
| **ORM & DB Driver** | **SQLAlchemy 2.0 (sync or async) + psycopg 3** (or `psycopg2-binary`) | Clean relational mapping, parameterized queries (prevents SQL injection), easy to explain in interview | Open source / Free |
| **DB Migrations / Schema** | **`schema.sql`** (exact SQL required by PDF) + optional **Alembic** or idempotent startup check | PDF explicitly asks for "a migration or `schema.sql` file in the repo" | Open source / Free |
| **Auth & Security** | **`pwdlib[argon2]`** or **`bcrypt`** + **`PyJWT`** | Industry-standard password hashing (avoid deprecated `passlib` bugs with modern `bcrypt`) + lightweight JWT signing | Open source / Free |
| **HTTP Client (External API)** | **`httpx`** | Clean timeouts, async support, reliable error handling for Art Institute of Chicago API | Open source / Free |
| **Testing (optional extra)** | **`pytest`** + FastAPI `TestClient` | Quick API smoke/authz tests | Open source / Free |
| **Database Host** | **Neon** (PostgreSQL) *(alternative: Supabase Postgres)* | True serverless Postgres, instant setup, generous free tier, no card needed, standard `DATABASE_URL` | Free forever tier (~0.5 GB storage) |
| **Frontend Framework** | **React 18/19 + Vite** + **React Router v6/v7** | Faster & simpler than Next.js for a pure SPA talking to FastAPI; zero SSR complexity to debug in interview | Open source / Free |
| **Styling** | **Tailwind CSS** (or clean CSS modules) | Fast responsive grid layouts, clean visual polish | Open source / Free |
| **Frontend Host** | **Vercel** | Auto-deploys from GitHub, instant HTTPS, free SPA rewrites (`vercel.json`) | Free Hobby tier |
| **Backend Host** | **Render** (Web Service) | Native Python + FastAPI hosting from GitHub, free HTTPS, env var UI | Free tier (sleeps after 15 min idle — **mention in README!**) |
| **External Art API** | **Art Institute of Chicago API** | Free, **no API key needed** (`https://api.artic.edu/api/v1/...`) | Free public API (send `AIC-User-Agent` header; max 1,000 results per search query) |
| **Version Control** | **GitHub** | Required for submission; connects directly to Render & Vercel | Free |

> **Local Dev DB Option:** Use **Neon Postgres** directly from day 1 (even locally, via `.env`), OR local PostgreSQL/SQLite. Using Neon from day 1 (with a separate branch or dev DB if desired) avoids "works on SQLite locally, breaks on Postgres in prod" bugs!

---

## 4. Complete System Architecture

```text
┌───────────────────────────┐
│   User Browser (Client)   │
│   React + Vite (Vercel)   │
│   Routes: /login,         │
│   /register, /boards,     │
│   /boards/:id, /search    │
└─────────────┬─────────────┘
              │  HTTPS JSON (Authorization: Bearer <jwt>)
              │  CORS restricted to FRONTEND_URL
              ▼
┌───────────────────────────┐       HTTPS GET (+ AIC-User-Agent header)      ┌──────────────────────────────┐
│   FastAPI Backend         │ ─────────────────────────────────────────────► │  Art Institute of Chicago    │
│   (Render Web Service)    │ ◄───────────────────────────────────────────── │  api.artic.edu/api/v1        │
│   - Auth & JWT            │       Trimmed JSON + IIIF image URLs           │  (No API key required)       │
│   - Boards & Pins CRUD    │                                                └──────────────────────────────┘
│   - Ownership checks      │
│   - Artwork Search Proxy  │
└─────────────┬─────────────┘
              │  SQL over SSL (SQLAlchemy + psycopg)
              ▼
┌───────────────────────────┐
│   PostgreSQL Database     │
│   (Neon / Supabase)       │
│   Tables: users, boards,  │
│           pins            │
└───────────────────────────┘
```

### Auth Strategy Decision (Document This in README!)
- **Choice:** **JWT (HS256) returned on `/auth/login` and `/auth/register`, sent via `Authorization: Bearer <token>` header.**
- **Why over HttpOnly cross-site cookies?** On free hosting, the frontend (`*.vercel.app`) and backend (`*.onrender.com`) live on **different domains**. Modern browsers (Safari ITP, Chrome third-party cookie controls) frequently block `SameSite=None; Secure` cookies across origins. Bearer tokens work reliably across all browsers with strict CORS.
- **Trade-off to mention honestly in README:** Storing JWT in `localStorage` is simpler for cross-origin free tiers, though it increases exposure if an XSS bug occurs; in production on a shared root domain (e.g., `app.example.com` + `api.example.com`), HttpOnly + Secure + `SameSite=Lax` cookies with refresh tokens would be preferred.
- **Token TTL:** e.g. 24 hours (`JWT_EXPIRE_MINUTES=1440`), signed with strong random `JWT_SECRET` from env vars.

---

## 5. Repository Folder Structure

```text
XDE/
├── APTITUDE.md                  # Part A answers (done closed-book, no AI)
├── README.md                    # Submission README (required sections)
├── PROJECT_PLAN.md              # This planning document (optional to keep or move to docs/)
├── .gitignore                   # Ignore .env, venv, node_modules, __pycache__, dist
├── .env.example                 # Root overview (or separate inside backend/ and frontend/)
├── backend/
│   ├── .env.example             # Backend env template (no real secrets)
│   ├── requirements.txt         # Pinned Python dependencies
│   ├── schema.sql               # Exact PostgreSQL DDL (tables, FKs, unique constraint, indexes)
│   ├── seed.py                  # Idempotent script to create demo account + sample boards/pins
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py              # FastAPI app, CORS, global error handlers, routers, /health
│   │   ├── config.py            # Pydantic BaseSettings reading env vars
│   │   ├── database.py          # SQLAlchemy engine, SessionLocal, get_db dependency
│   │   ├── security.py          # Password hashing (bcrypt), JWT create/verify
│   │   ├── deps.py              # get_current_user dependency
│   │   ├── errors.py            # Consistent JSON error response helpers
│   │   ├── models/              # SQLAlchemy ORM models package
│   │   │   ├── __init__.py
│   │   │   ├── user.py
│   │   │   ├── board.py
│   │   │   └── pin.py
│   │   ├── schemas/             # Pydantic request/response schemas package
│   │   │   ├── __init__.py
│   │   │   ├── auth.py
│   │   │   ├── board.py
│   │   │   ├── pin.py
│   │   │   └── search.py
│   │   ├── routers/             # FastAPI route handlers
│   │   │   ├── __init__.py
│   │   │   ├── auth.py          # POST /auth/register, POST /auth/login, GET /auth/me
│   │   │   ├── boards.py        # GET/POST /boards, GET/PUT/DELETE /boards/{id}, POST /boards/{id}/pins
│   │   │   ├── pins.py          # PATCH/DELETE /pins/{id}
│   │   │   └── search.py        # GET /search?q=...&page=...&limit=...
│   │   └── services/            # Business logic & external API services
│   │       ├── __init__.py
│   │       ├── auth_service.py
│   │       ├── board_service.py
│   │       ├── pin_service.py
│   │       └── artic.py         # Art Institute of Chicago API client + IIIF URL builder
│   └── tests/                   # (Optional extra) pytest API tests
│       └── test_api.py
└── frontend/
    ├── .env.example             # VITE_API_URL=http://localhost:8000
    ├── vercel.json              # SPA fallback rewrite so /boards/1 doesn't 404 on refresh
    ├── package.json
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── main.jsx
        ├── App.jsx              # Routes + AuthProvider + ProtectedRoute
        ├── index.css            # Tailwind or clean responsive styles
        ├── api/
        │   └── client.js        # Fetch wrapper: base URL, Bearer header, JSON error parsing
        ├── context/
        │   └── AuthContext.jsx  # user, token, login, register, logout, authLoading
        ├── components/
        │   ├── Navbar.jsx       # Brand, Boards, Search, user email, Logout
        │   ├── ProtectedRoute.jsx
        │   ├── LoadingSpinner.jsx
        │   ├── ErrorBanner.jsx
        │   ├── BoardCard.jsx
        │   ├── PinCard.jsx      # Inline note editor + remove button (no full page reload)
        │   ├── ArtworkCard.jsx  # Search result + "Save to board" picker/button
        │   └── Modal.jsx        # Reusable dialog for create/edit board or confirm delete
        └── pages/
            ├── LoginPage.jsx
            ├── RegisterPage.jsx
            ├── BoardsPage.jsx       # List boards + create board form/modal
            ├── BoardDetailPage.jsx  # Board header, edit/delete board, responsive pin grid
            ├── SearchPage.jsx       # Search bar, pagination, ArtworkCard grid, save to board
            └── NotFoundPage.jsx
```

---

## 6. Database Schema (`backend/schema.sql`)

Matches the PDF's suggested data model directly, with proper PostgreSQL types, cascading deletes, unique constraint, and indexes:

```sql
CREATE TABLE IF NOT EXISTS users (
    id            SERIAL PRIMARY KEY,
    email         VARCHAR(255) NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS boards (
    id            SERIAL PRIMARY KEY,
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title         VARCHAR(120) NOT NULL,
    description   TEXT NOT NULL DEFAULT '',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS pins (
    id            SERIAL PRIMARY KEY,
    board_id      INTEGER NOT NULL REFERENCES boards(id) ON DELETE CASCADE,
    external_id   INTEGER NOT NULL,
    title         VARCHAR(500) NOT NULL,
    artist        VARCHAR(500) NOT NULL DEFAULT 'Unknown artist',
    image_url     TEXT NOT NULL DEFAULT '',
    note          TEXT NOT NULL DEFAULT '',
    created_at    TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_pins_board_external UNIQUE (board_id, external_id)
);

CREATE INDEX IF NOT EXISTS idx_boards_user_id ON boards(user_id);
CREATE INDEX IF NOT EXISTS idx_pins_board_id ON pins(board_id);
```

> **Note on `external_id`:** Art Institute of Chicago artwork IDs are integers (e.g. `27992`), so `INTEGER` (or `VARCHAR(64)` if you ever want to support multiple providers later) works cleanly. Mentioning this choice in `README.md` is a nice touch.
>
> **Note on Authorization:** When querying a `board` by `id`:
> - If no board exists with that `id` → return **`404 Not Found`**.
> - If the board exists but `board.user_id != current_user.id` → return **`403 Forbidden`** (or `404` to hide existence — PDF mentions both `403` and `404` in sensible status codes, so returning `403` on ownership mismatch clearly proves authorization to reviewers and matches the rubric!).
> - Same rule for `PATCH /pins/{id}` and `DELETE /pins/{id}`: join `Pin -> Board` and verify `board.user_id == current_user.id`.

---

## 7. Complete REST API Contract

### Consistent Error Format (Every Error Returns This Shape!)
```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Email must be a valid email address.",
    "details": null
  }
}
```
Override FastAPI's `RequestValidationError`, `HTTPException`, and unhandled `Exception` handlers in `main.py` so **every** error response (`400`, `401`, `403`, `404`, `409`, `422`, `502`, `500`) uses this exact consistent JSON envelope. (Tip: map validation errors to **`400`** with clear field messages, or document clearly if using `400` vs `422` — PDF specifically lists `200, 201, 400, 401, 403, 404`, so returning `400` for validation errors is extra aligned!)

### Endpoint Table

| Method & Path | Auth | Request Body / Query | Success Response | Error Statuses |
| :--- | :--- | :--- | :--- | :--- |
| `GET /health` | Public | — | `200` `{ "status": "ok" }` | — |
| `POST /auth/register` | Public | `{ email, password }` (min 8 chars) | `201` `{ id, email, created_at }` *(no token; user logs in via `/auth/login`)* | `400` validation, `409` email already exists |
| `POST /auth/login` | Public | `{ email, password }` | `200` `{ token, user: { id, email, created_at } }` | `400` validation, `401` invalid credentials |
| `GET /auth/me` | Required | — | `200` `{ id, email, created_at }` | `401` missing/invalid/expired token |
| `GET /boards` | Required | — | `200` `[ { id, title, description, created_at, pin_count, cover_image_url } ]` | `401` |
| `POST /boards` | Required | `{ title, description? }` (title 1–120 chars) | `201` `{ id, title, description, created_at, pin_count: 0 }` | `400`, `401` |
| `GET /boards/{id}` | Required (owner) | — | `200` `{ id, title, description, created_at, pins: [...] }` | `401`, `403` not owner, `404` not found |
| `PUT /boards/{id}` | Required (owner) | `{ title, description? }` | `200` `{ id, title, description, created_at }` | `400`, `401`, `403`, `404` |
| `DELETE /boards/{id}` | Required (owner) | — | `200` `{ deleted: true, id }` | `401`, `403`, `404` |
| `POST /boards/{id}/pins` | Required (owner) | `{ external_id, title, artist?, image_url?, note? }` | `201` `{ id, board_id, external_id, title, artist, image_url, note, created_at }` | `400`, `401`, `403`, `404`, `409` duplicate pin on board |
| `PATCH /pins/{id}` | Required (owner) | `{ note }` (0–1000 chars) | `200` `{ id, board_id, external_id, title, artist, image_url, note, created_at }` | `400`, `401`, `403`, `404` |
| `DELETE /pins/{id}` | Required (owner) | — | `200` `{ deleted: true, id }` | `401`, `403`, `404` |
| `GET /search` | Required | `?q=<text>&page=<1..>&limit=<1..24>` (default `limit=12`) | `200` `{ query, items: [...], pagination: { page, limit, total, total_pages, has_next, has_prev } }` | `400` empty q / page > max, `401`, `502` upstream API error |

> **Security Tip:** On `POST /auth/register`, **normalize email** (`.strip().lower()`) before checking uniqueness and saving so `User@Mail.com` and `user@mail.com` don't create duplicate accounts.
>
> **Why `GET /boards` returns `pin_count` and `cover_image_url`:** Makes the boards list look like a real visual Mood Board app with a single efficient SQL query (no N+1 calls from the frontend).

---

## 8. Art Institute of Chicago API Integration Details

Verified against `https://api.artic.edu/docs/`:

1. **Upstream Request (called ONLY from FastAPI backend, never from browser):**
   ```text
   GET https://api.artic.edu/api/v1/artworks/search
   Query params:
     q      = <user search query>
     fields = id,title,artist_display,image_id
     limit  = 12   (allowed 1–24)
     page   = <page number>
   Required/Recommended Header:
     AIC-User-Agent: mood-board-app (your-email@example.com)
   ```
2. **IIIF Image URL Construction (use `config.iiif_url` returned by API, fallback `https://www.artic.edu/iiif/2`):**
   ```python
   iiif_base = payload.get("config", {}).get("iiif_url", "https://www.artic.edu/iiif/2")
   image_url = f"{iiif_base}/{image_id}/full/843,/0/default.jpg" if image_id else None
   ```
   *(For faster search thumbnails, `full/400,/0/default.jpg` or `full/843,/0/default.jpg` both work; `400,` loads fast on grids and `843,` looks crisp in detail views.)*
3. **Important Upstream Quirks to Handle Cleanly:**
   - **1,000-record search cap:** Art Institute's search API errors if `page * limit > 1000`. Clamp `total_pages = min(raw_total_pages, 1000 // limit)` and reject requests exceeding that cap with a clear `400` message.
   - **Missing `image_id`:** Some artworks have `image_id: null`. Return `image_url: null` (or fallback placeholder in UI) — never crash or build `.../null/...`.
   - **Timeouts & upstream failure:** Use `httpx.AsyncClient(timeout=10.0)`. Catch `httpx.TimeoutException` and `httpx.HTTPError` → return `502 Bad Gateway` with friendly JSON error message.
   - **Trimmed result shape returned to frontend:**
     ```json
     {
       "external_id": 27992,
       "title": "A Sunday on La Grande Jatte — 1884",
       "artist": "Georges Seurat (French, 1859–1891)",
       "image_url": "https://www.artic.edu/iiif/2/2d484387-2509-5e8e-2c43-22f9981972eb/full/400,/0/default.jpg",
       "image_url_large": "https://www.artic.edu/iiif/2/2d484387-2509-5e8e-2c43-22f9981972eb/full/843,/0/default.jpg"
     }
     ```
   - **Empty query / no results:** Empty `q` → `400` validation error; valid `q` with zero hits → `200` with `items: []` and UI shows a friendly empty state.

---

## 9. Environment Variables (`.env.example` Templates)

### `backend/.env.example`
```env
DATABASE_URL=postgresql+psycopg://USER:PASSWORD@HOST/DBNAME?sslmode=require
JWT_SECRET=replace-with-a-long-random-secret-key
JWT_ALGORITHM=HS256
JWT_EXPIRE_MINUTES=1440
FRONTEND_ORIGINS=http://localhost:5173
AIC_USER_AGENT=mood-board-app (your-email@example.com)
```

### `frontend/.env.example`
```env
VITE_API_URL=http://localhost:8000
```

> **Security Rule:** Commit `.env.example` files ONLY. Keep real `.env` files in `.gitignore`. Double-check `git status` and `git diff` before every commit.

---

## 10. Chunk-Wise Implementation Plan

Suggested schedule (from **Saturday 19 Dec 2026 afternoon** to **Monday 21 Dec 2026, 6:00 PM IST**):

| Chunk | Focus | Target Window | Key Deliverable |
| :--- | :--- | :--- | :--- |
| **Chunk 0** | Part A (closed-book, 40 min!) | Sat afternoon | `APTITUDE.md` completed honestly |
| **Chunk 1** | Repo, DB & FastAPI skeleton | Sat afternoon | GitHub repo, Neon DB, `/health`, `schema.sql`, `.env.example` |
| **Chunk 2** | Auth & Security | Sat evening | Register, login, `/auth/me`, bcrypt/argon2, JWT, error envelope |
| **Chunk 3** | Boards & Pins CRUD + Authorization | Sat evening | Full CRUD, FK + unique constraint, `403`/`404` ownership checks |
| **Chunk 4** | External Artwork Search API Proxy | Sun morning | `GET /search` wrapping Art Institute API, pagination, timeouts |
| **Chunk 5** | Frontend Scaffold & Auth UI | Sun morning/afternoon | React + Vite + Router, Login/Register, ProtectedRoute, Navbar |
| **Chunk 6** | Core Frontend Flows & UX Polish | Sun afternoon/evening | Boards list, Board detail pin grid, Search & Save to board, inline note edit, delete without reload |
| **Chunk 7** | Seed Data, Tests & Optional Extra | Mon morning | `seed.py` demo account, (optional: `pytest` tests + 1 small extra) |
| **Chunk 8** | Free-Tier Deployment & README | Mon morning/afternoon | Render + Vercel live, CORS verified, README + AI disclosure |
| **Chunk 9** | Final QA & Submission Email | Mon before 4:00 PM IST | Private-window full flow test + email sent with 2-hr buffer |

---

### Chunk 0 — Part A: Aptitude & Fundamentals (Closed-Book)
**Work:**
1. Turn off AI, browser search, and code runner.
2. Start a 40-minute timer.
3. Answer Q1–Q15 and S1–S2 directly in `APTITUDE.md` at repo root.
4. Do not revise answers afterwards with AI.

**Done when:** `APTITUDE.md` has 15 MCQ answers (`1. X` ... `15. X`) and 2 concise short answers (~5 lines each).  
**Git commit:** `docs: add Part A aptitude answers`

---

### Chunk 1 — Project Setup, GitHub Repo & PostgreSQL Database
**Work:**
1. Initialize Git repo in `c:\Users\Amit\OneDrive\Desktop\XDE` and create a GitHub repo.
2. Add `.gitignore` (Python `venv/`, `__pycache__/`, `.env`, Node `node_modules/`, `dist/`).
3. Create a free PostgreSQL database on **Neon** (or **Supabase**) and copy its connection string.
4. Create `backend/` folder structure, Python virtual environment (`python -m venv .venv`), and `requirements.txt`:
   - `fastapi`, `uvicorn[standard]`, `sqlalchemy`, `psycopg[binary]`, `pydantic[email]`, `pydantic-settings`, `PyJWT`, `pwdlib[argon2]` (or `bcrypt`), `httpx`, `python-dotenv`
5. Write `backend/schema.sql` and run it against Neon Postgres (via Neon SQL editor or `psql`).
6. Create `backend/.env.example` and local `backend/.env` (untracked).
7. Implement `config.py`, `database.py`, `models.py`, `errors.py`, and minimal `main.py` with `GET /health` (testing DB connectivity) and CORS middleware reading `FRONTEND_ORIGINS`.

**Verify:**
- `uvicorn app.main:app --reload` starts cleanly.
- `GET http://localhost:8000/health` returns `200 {"status": "ok"}`.
- Tables `users`, `boards`, `pins` exist in Neon with FK + unique constraint visible.

**Git commit:** `chore: scaffold FastAPI backend, schema.sql, and database config`

---

### Chunk 2 — Authentication & Security Foundation
**Work:**
1. Implement `security.py`:
   - `hash_password(plain: str) -> str`
   - `verify_password(plain: str, hashed: str) -> bool`
   - `create_access_token(user_id: int, email: str) -> str`
   - `decode_access_token(token: str) -> dict`
2. Implement `schemas.py` for auth (`RegisterRequest`, `LoginRequest`, `UserOut`, `AuthResponse`). Validate email format & password length (min 8 chars).
3. Implement `deps.py` with `get_current_user` reading `Authorization: Bearer <token>` and returning `401` on missing/malformed/expired tokens or deleted user.
4. Implement `routers/auth.py`:
   - `POST /auth/register` (`201`, normalize email, handle duplicate → `409`)
   - `POST /auth/login` (`200`, wrong email or password → same generic `401` message so attackers can't enumerate emails)
   - `GET /auth/me` (`200`, protected)
5. Register custom exception handlers in `main.py` so every error returns `{ "error": { "code", "message", "details" } }` and FastAPI validation errors map cleanly to `400`.

**Verify (via `http://localhost:8000/docs`):**
- Register new user → `201` with token & user (no `password_hash` exposed!).
- Register same email again (different casing) → `409`.
- Login with wrong password → `401`.
- Call `/auth/me` without token → `401`; with token → `200`.

**Git commit:** `feat: add JWT auth endpoints, password hashing, and JSON error handlers`

---

### Chunk 3 — Boards & Pins CRUD + Strict Authorization
**Work:**
1. Add Pydantic schemas in `schemas.py`: `BoardCreate`, `BoardUpdate`, `BoardSummaryOut`, `BoardDetailOut`, `PinCreate`, `PinUpdate`, `PinOut`.
2. Add helper in `boards.py`: `get_owned_board(board_id, user, db)`:
   - Not found → `404`
   - Wrong owner → `403`
3. Implement `routers/boards.py`:
   - `GET /boards` — list only `current_user`'s boards, newest first, including `pin_count` and `cover_image_url` (most recent pin's image)
   - `POST /boards` — create board (`201`)
   - `GET /boards/{id}` — board details + pins sorted newest first
   - `PUT /boards/{id}` — update title/description
   - `DELETE /boards/{id}` — delete board (DB `ON DELETE CASCADE` removes its pins)
   - `POST /boards/{id}/pins` — save pin; catch Postgres `IntegrityError` on `uq_pins_board_external` → return `409` `"This artwork is already pinned to this board."`
4. Implement `routers/pins.py`:
   - `PATCH /pins/{id}` — check pin exists (`404`) and parent board belongs to `current_user` (`403`); update `note`
   - `DELETE /pins/{id}` — same checks; delete pin

**Verify:**
- Create **two users** (A and B).
- User A creates a board and pins an artwork; pinning the same artwork again returns `409`.
- User B tries `GET`, `PUT`, `DELETE` on User A's board and `PATCH`, `DELETE` on User A's pin → **all return `403`**.
- Request nonexistent board/pin ID → returns `404`.
- Deleting a board removes its pins automatically.

**Git commit:** `feat: implement boards and pins CRUD with ownership authorization`

---

### Chunk 4 — Art Institute of Chicago Search Proxy
**Work:**
1. Implement `services/artic.py`:
   - Async `search_artworks(query: str, page: int, limit: int) -> dict`
   - Sends `AIC-User-Agent` header from `settings.AIC_USER_AGENT`
   - Requests only `fields=id,title,artist_display,image_id`
   - Handles 1,000-record pagination cap safely (`max_page = 1000 // limit`)
   - Builds `image_url` (`full/400,/0/default.jpg`) and `image_url_large` (`full/843,/0/default.jpg`) using `config.iiif_url` (null if `image_id` is missing)
   - Uses `timeout=10.0` and raises typed error for `httpx.TimeoutException` / `httpx.HTTPError` / non-200 status
2. Implement `routers/search.py`:
   - `GET /search?q=...&page=1&limit=12` (protected via `get_current_user`)
   - Rejects blank `q` with `400`, clamps/validates `limit` (1–24) and `page` (>= 1)
   - Returns trimmed JSON + clean `pagination` metadata (`page`, `limit`, `total`, `total_pages`, `has_next`, `has_prev`)

**Verify:**
- `GET /search?q=monet&page=1&limit=12` returns 12 trimmed artworks with working image URLs.
- `GET /search?q=xyznonexistentartwork12345` returns `200` with `items: []`.
- `GET /search?q=` returns `400`.
- `GET /search?q=cats&page=100&limit=12` returns `400` (above 1,000-record cap).
- Image URLs open cleanly in the browser.

**Git commit:** `feat: add Art Institute of Chicago search proxy endpoint`

---

### Chunk 5 — Frontend Scaffold, Routing & Authentication UI
**Work:**
1. Scaffold Vite + React app in `frontend/` (`npm create vite@latest frontend -- --template react`).
2. Install `react-router-dom` and configure styling (Tailwind CSS or clean custom CSS with CSS variables).
3. Create `frontend/.env.example` and local `frontend/.env` (`VITE_API_URL=http://localhost:8000`).
4. Add `frontend/vercel.json` with SPA rewrite rule (`"/(.*)" -> "/index.html"`).
5. Build `src/api/client.js`:
   - Prepends `import.meta.env.VITE_API_URL`
   - Attaches `Authorization: Bearer <token>` if present
   - Parses consistent backend `{ error: { message } }` JSON into thrown Error
   - On `401` (for non-auth endpoints), triggers logout/redirect to `/login`
6. Build `AuthContext.jsx`:
   - Stores token in `localStorage` (persists across refresh)
   - Calls `GET /auth/me` on app boot to hydrate user
   - Exposes `user`, `isAuthenticated`, `loading`, `login`, `register`, `logout`
7. Build `Navbar.jsx`, `ProtectedRoute.jsx`, `LoginPage.jsx`, `RegisterPage.jsx`:
   - Client-side validation (valid email format, password >= 8 chars, confirm password match on register, clear inline errors)
   - Loading disabled state on submit buttons
   - Redirect logged-in users away from `/login` and `/register` to `/boards`

**Verify:**
- Register, refresh page (stays logged in!), logout, login again.
- Visiting `/boards` while logged out redirects to `/login`.
- Bad credentials show clear inline error message without blank screen.

**Git commit:** `feat: scaffold React frontend with routing and auth pages`

---

### Chunk 6 — Core Frontend Views & Live Interactions (No Full Reload!)
**Work:**
1. **`BoardsPage.jsx` (`/boards`):**
   - Responsive grid of `BoardCard`s showing title, description, pin count, cover image preview (or clean placeholder)
   - "New Board" button opening form/modal with client-side validation (title required, max 120 chars)
   - Empty state ("Create your first board to start collecting art")
   - Loading & error states with retry button
2. **`BoardDetailPage.jsx` (`/boards/:id`):**
   - Header with title, description, Edit Board modal (`PUT /boards/:id`), Delete Board with confirmation (`DELETE /boards/:id` → redirects to `/boards`), link to "Add Artworks" (`/search`)
   - Responsive pin grid (CSS Grid: 1 col mobile → 2 cols tablet → 3–4 cols desktop)
   - Each `PinCard` supports:
     - Clean artwork image (graceful fallback if missing/failed), title, artist
     - **Inline note editing** (`PATCH /pins/{id}`) updating state immediately without page reload + saving indicator + error feedback
     - **Remove pin** (`DELETE /pins/{id}`) removing card immediately without page reload
   - Handles `403` / `404` gracefully if someone visits a foreign or missing board ID in URL
3. **`SearchPage.jsx` (`/search`):**
   - Search input synced with URL query params (`?q=...&page=...`) so refresh/back button work naturally!
   - Fetches user's boards for the **"Save to board"** selector dropdown
   - Renders `ArtworkCard` grid with pagination (`Previous` / `Page X of Y` / `Next`)
   - Clicking **"Save to board"** sends `POST /boards/{selectedBoardId}/pins` and shows immediate inline feedback (`Saved!` badge without reload; handles `409` duplicate gracefully: `"Already saved on this board"`)
   - Handles loading skeletons/spinner, empty results state, and upstream API error state with Retry button
   - If user has no boards yet, shows a quick inline prompt/link to create one first

**Verify:**
- Full flow end-to-end without refreshing once: register → create board → search `"van gogh"` → paginate to page 2 → save artwork → try saving same artwork again (`409` message) → open board → edit note → reload page (persists!) → remove pin → edit board title → delete board.
- Check mobile width (~375px) and desktop width (~1440px) in browser DevTools.

**Git commit:** `feat: build boards, board detail pins grid, and artwork search UI`

---

### Chunk 7 — Demo Seed Script & Optional Quality Boosts
**Work:**
1. Write `backend/seed.py` (idempotent — safe to run twice without duplicating):
   - Creates demo user (e.g., `demo@moodboard.dev` / strong simple password — document in submission email!)
   - Creates 2 curated boards (e.g., *"Impressionist Light"*, *"Japanese Woodblock Prints"*)
   - Fetches 4–5 real artworks from Art Institute API (or hardcoded verified IDs + IIIF URLs) and inserts pins with thoughtful sample notes
2. **Optional Extra (pick at most 1–2 ONLY after core works 100%):**
   - **Best high-ROI extra:** `backend/tests/test_api.py` with `pytest` covering register/login, board CRUD, `403` cross-user access block, duplicate pin `409`, and mocked `/search`.
   - **Second good small extra:** Read-only public share link for a board (`share_token` column) OR subtle hover/card transition CSS polish.
   - *Skip AI features / Docker / drag-and-drop unless core is deployed and tested early.*

**Verify:**
- Run `python seed.py` twice — no duplicate errors, demo account has rich boards & pins.
- (If tests added) `pytest` passes all tests.

**Git commit:** `chore: add idempotent demo seed script and API tests`

---

### Chunk 8 — Free-Tier Deployment (Render + Vercel) & README
**Work:**
1. **Confirm Database (Neon / Supabase):** Ensure `schema.sql` is applied and `seed.py` has populated the demo account.
2. **Deploy Backend on Render (Free Web Service):**
   - Connect GitHub repo → Root Directory: `backend`
   - Build Command: `pip install -r requirements.txt`
   - Start Command: `uvicorn app.main:app --host 0.0.0.0 --port $PORT`
   - Env Vars: `DATABASE_URL`, `JWT_SECRET` (generate fresh random secret!), `JWT_ALGORITHM=HS256`, `JWT_EXPIRE_MINUTES=1440`, `AIC_USER_AGENT`, `FRONTEND_ORIGINS=http://localhost:5173` (update after Vercel URL is known)
   - Verify `https://<your-api>.onrender.com/health` returns `{"status":"ok"}`
3. **Deploy Frontend on Vercel (Free Hobby):**
   - Connect GitHub repo → Root Directory: `frontend`
   - Framework Preset: `Vite`
   - Env Var: `VITE_API_URL=https://<your-api>.onrender.com` (no trailing slash!)
   - Deploy and copy `https://<your-app>.vercel.app`
4. **Update Backend CORS:**
   - Set `FRONTEND_ORIGINS=https://<your-app>.vercel.app,http://localhost:5173` on Render and redeploy.
5. **Write `README.md` (Required Sections from PDF):**
   - Live Demo URLs (Frontend + API base URL + `/docs` URL)
   - Note that **Render free tier sleeps when idle** (~30–50s cold start on first request)
   - Step-by-step local setup (backend + frontend + DB schema + seed script)
   - Short architecture explanation (what talks to what + ASCII diagram)
   - Complete API endpoint table
   - Key decisions & trade-offs (FastAPI + React/Vite + Neon; Bearer JWT vs HttpOnly cookies on cross-origin free hosting; `403` vs `404`; IIIF URL construction & 1,000-result cap; `UNIQUE(board_id, external_id)`)
   - What you did not finish & what you would do next (e.g., refresh tokens + HttpOnly cookies on shared domain, Alembic migrations, share links, tag filtering, rate limiting)
   - **Honest AI tool disclosure** (which AI tool(s) you used and for what parts of Part B; confirm Part A was done closed-book)
   - Demo account credentials reference (optional — definitely include in submission email!)

**Git commit:** `docs: add deployment config, README, architecture, and trade-offs`

---

### Chunk 9 — Final QA & Submission Checklist
Run this exact check in a **fresh Incognito / Private browser window** before emailing:
- [ ] Open live frontend URL in private window (wait briefly if Render wakes up).
- [ ] Register a **brand-new user** → lands on empty boards page.
- [ ] Create a board → search an artwork (e.g., `"cats"` or `"monet"`) → paginate → save pin → verify duplicate pin shows friendly error.
- [ ] Open board detail → refresh the page directly at `/boards/<id>` (confirms `vercel.json` SPA rewrite works!).
- [ ] Edit the pin's note (no full reload) → refresh → note persisted.
- [ ] Remove the pin (no full reload) → edit board → delete board.
- [ ] Log out → log in with the **demo account** → verify sample boards & pins display nicely with images.
- [ ] Verify `APTITUDE.md` is in the repo **root** with exact format (`1. B`, etc. + S1 & S2).
- [ ] Verify **no secrets / `.env` files** are committed anywhere in Git history.
- [ ] Verify GitHub repo is **public** (or shared as instructed by coordinator).
- [ ] Optional: Record a crisp 2–3 minute Loom/screen walkthrough showing live flow.
- [ ] Send **one email** to the coordinator before **Monday, 21 Dec 2026, 6:00 PM IST**:
  - **Subject:** `Full Stack Assessment: [Your Name]`
  - **Body includes:**
    1. GitHub repository link
    2. Live frontend URL + Live API base URL
    3. Demo account login (email + password)
    4. Confirmation that `APTITUDE.md` and `README.md` are in repo root
    5. (Optional) 2–3 min walkthrough video link

---

## 11. In-Person Interview Prep (What They Will Ask You)
Be ready to walk through and extend live:
1. **Why JWT vs Sessions?** Know the trade-off between cross-domain `localStorage` Bearer token vs same-domain `HttpOnly` cookie.
2. **Trace one request end-to-end:** e.g., "What happens when a user clicks Save to board?" (`React ArtworkCard -> api/client.js -> FastAPI CORS -> get_current_user -> get_owned_board -> SQLAlchemy insert -> UNIQUE constraint -> 201 JSON -> React state update`).
3. **Why proxy Art Institute API through FastAPI instead of calling it from React?** Keeps external dependency behind one boundary (consistent shape, timeout/error handling, caching/rate-limiting later, header control, no leaked keys if API changes to require one).
4. **Preventing SQL injection & broken access control:** SQLAlchemy parameterized queries + checking `board.user_id == current_user.id` on every single read/write/delete endpoint.
5. **Likely live extensions they might ask you to code:**
   - Add a **tag** or **color/category** field to pins and filter by it.
   - Add **search within a user's boards/pins** (`ILIKE`).
   - Add a **sort order** query param (`newest` / `oldest` / `title`).
   - Add a **public read-only share link** for a board.
   - Add a **pin count limit** per board or pagination on `GET /boards`.

---

## 12. Explicitly Out of Scope (Do NOT Waste Time On)
Per the PDF's "Not needed" section:
- Admin dashboards
- Payments
- Email verification
- Perfect pixel design
- Supporting every browser edge case

Focus on a **clean, secure, tested, live-deployed core** first.
