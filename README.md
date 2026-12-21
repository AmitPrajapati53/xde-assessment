# Mood Board — Visual Inspiration Curator

A full-stack web application where signed-in users search artworks from the Art Institute of Chicago collection, save them as pins onto themed mood boards, and manage boards and notes in real time.

Built for the **XDE Studios Full Stack Developer Intern Take-Home Assessment**.

---

## Live Deployment

* **Frontend (Vercel):** https://xde-assessment.vercel.app
* **Backend API (Render):** https://xde-assessment.onrender.com
* **Interactive API Docs (Swagger):** https://xde-assessment.onrender.com/docs
* **Demo Account:** `amit@gmail.com` / `amit1234`

> **Free-Tier Cold Start Note:** The backend is hosted on Render's free tier, which sleeps after 15 minutes of inactivity. The very first request after an idle period may take **30–50 seconds** while the container wakes up.

---

## Architecture: What Talks to What

```text
┌─────────────────────────────┐
│  Browser (React + Vite)     │
│  Hosted on Vercel           │
│  /login, /register,         │
│  /boards, /boards/:id,      │
│  /search                    │
└──────────────┬──────────────┘
               │  HTTPS JSON + Authorization: Bearer <jwt>
               │  (CORS restricted to FRONTEND_ORIGINS)
               ▼
┌─────────────────────────────┐       HTTPS GET + AIC-User-Agent       ┌───────────────────────────────┐
│  FastAPI Backend            │ ─────────────────────────────────────► │  Art Institute of Chicago API │
│  Hosted on Render           │ ◄───────────────────────────────────── │  api.artic.edu/api/v1         │
│  - Auth & JWT (PyJWT)       │       Trimmed JSON + IIIF image URLs   │  (Public, no key required)    │
│  - Boards & Pins CRUD       │                                        └───────────────────────────────┘
│  - Ownership Authorization  │
│  - External Search Proxy    │
└──────────────┬──────────────┘
               │  SQL over SSL (SQLAlchemy 2.0 + psycopg 3)
               ▼
┌─────────────────────────────┐
│  PostgreSQL Database        │
│  Hosted on Neon             │
│  Tables: users, boards,     │
│          pins               │
└─────────────────────────────┘
```

1. **Frontend (`frontend/`):** React 18 + Vite + React Router SPA. Stores the JWT in `localStorage` and sends it on every protected request via a centralized `fetch` wrapper (`src/api/client.js`). All pin/note/board mutations update React state immediately without a full page reload.
2. **Backend (`backend/`):** Modular FastAPI application (`app/models/`, `app/schemas/`, `app/services/`, `app/routers/`). Validates input with Pydantic, hashes passwords with `bcrypt`, enforces per-user ownership on every board and pin, and proxies artwork searches to the Art Institute of Chicago API so external calls never happen directly from the browser.
3. **Database:** PostgreSQL on Neon with foreign keys (`ON DELETE CASCADE`) and a composite unique constraint `UNIQUE(board_id, external_id)` preventing duplicate pins on the same board. `backend/schema.sql` contains the full DDL

---

## API Endpoints

All error responses follow a consistent JSON envelope:

```json
{
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable explanation.",
    "details": null
  }
}
```

| Method & Path | Auth | Purpose | Status Codes |
| :--- | :--- | :--- | :--- |
| `GET /health` | Public | Health check & DB connectivity check (`SELECT 1`) | `200` |
| `POST /auth/register` | Public | Create a new user account (normalizes email, hashes password) | `201`, `400`, `409` |
| `POST /auth/login` | Public | Verify credentials and issue a signed JWT | `200`, `400`, `401` |
| `GET /auth/me` | Required | Return the authenticated user's profile | `200`, `401` |
| `GET /boards` | Required | List the current user's boards with `pin_count` & `cover_image_url` | `200`, `401` |
| `POST /boards` | Required | Create a new board | `201`, `400`, `401` |
| `GET /boards/{id}` | Required (owner) | Get board details and its pins (newest first) | `200`, `401`, `403`, `404` |
| `PUT /boards/{id}` | Required (owner) | Update board title and description | `200`, `400`, `401`, `403`, `404` |
| `DELETE /boards/{id}` | Required (owner) | Delete a board and cascade-delete its pins | `200`, `401`, `403`, `404` |
| `POST /boards/{id}/pins` | Required (owner) | Pin an artwork to a board | `201`, `400`, `401`, `403`, `404`, `409` |
| `PATCH /pins/{id}` | Required (owner) | Edit a pin's note | `200`, `400`, `401`, `403`, `404` |
| `DELETE /pins/{id}` | Required (owner) | Remove a pin from a board | `200`, `401`, `403`, `404` |
| `GET /search?q=...&page=1&limit=12` | Required | Backend proxy for Art Institute of Chicago search with pagination | `200`, `400`, `401`, `502` |
| `GET /search/image/{image_id}?w=400` | Public | Backend IIIF image proxy (avoids browser hotlink/Cloudflare 403 blocks) | `200`, `400`, `502` |

---

## Local Setup (Step by Step)

### Prerequisites
* Python 3.10+
* Node.js 18+ and npm
* A PostgreSQL database (e.g. free [Neon](https://neon.tech) database) or local SQLite for quick testing

### 1. Clone the repository
```bash
git clone <your-github-repo-url>
cd XDE
```

### 2. Backend setup
```bash
cd backend
python -m venv .venv

# Windows PowerShell:
.\.venv\Scripts\Activate.ps1
# macOS / Linux:
# source .venv/bin/activate

pip install -r requirements.txt
```

Create `backend/.env` from the template:
```bash
cp .env.example .env
```
Fill in:
* `DATABASE_URL` — your Neon/PostgreSQL URL (e.g. `postgresql+psycopg://USER:PASSWORD@HOST/DBNAME?sslmode=require`)
* `JWT_SECRET` — generate a random key with `python -c "import secrets; print(secrets.token_urlsafe(48))"`
* `FRONTEND_ORIGINS=http://localhost:5173`
* `AIC_USER_AGENT=mood-board-app (your-email@example.com)`

Apply the schema (optional, as FastAPI also runs `Base.metadata.create_all` on startup):
```bash
psql "$DATABASE_URL" -f schema.sql
```

Seed the demo user and sample boards/pins (idempotent):
```bash
python seed.py
```

Start the FastAPI server:
```bash
uvicorn app.main:app --reload
```
API is now live at `http://127.0.0.1:8000` (docs at `http://127.0.0.1:8000/docs`).

### 3. Frontend setup
Open a second terminal:
```bash
cd frontend
npm install
cp .env.example .env
```
Ensure `frontend/.env` contains:
```env
VITE_API_URL=http://localhost:8000
```
Start the Vite dev server:
```bash
npm run dev
```
Open `http://localhost:5173`.

### 4. Run Backend API Tests
```bash
cd backend
pip install -r requirements-dev.txt
pytest -v
```
Tests run against an isolated temporary SQLite database and mock external HTTP requests so they never touch your live database.

---

## Key Decisions & Trade-Offs

1. **FastAPI + React/Vite + PostgreSQL (Neon):**
   * Chose FastAPI for automatic Pydantic request validation, clean dependency injection (`get_db`, `get_current_user`), and built-in OpenAPI `/docs`.
   * Chose Vite + React over Next.js to keep the frontend a clean, fast SPA with zero SSR configuration overhead on free-tier split hosting.
2. **Bearer JWT in `localStorage` vs. HttpOnly Cookies:**
   * On free hosting, Vercel (`*.vercel.app`) and Render (`*.onrender.com`) live on different top-level domains. Cross-site `SameSite=None; Secure` cookies are frequently blocked by modern browser privacy protections.
   * Returning a signed HS256 JWT from `POST /auth/login` and sending it via `Authorization: Bearer <token>` works reliably across all browsers with strict CORS.
   * *Trade-off:* Storing JWTs in `localStorage` is exposed if an XSS vulnerability exists; in production on a shared root domain (`app.example.com` + `api.example.com`), `HttpOnly; Secure; SameSite=Lax` cookies with short-lived access tokens and refresh tokens would be preferred.
3. **Separate Registration & Login (`POST /auth/register` vs. `POST /auth/login`):**
   * `POST /auth/register` creates the account and returns `201` with the user profile only; `POST /auth/login` is the sole endpoint that issues a JWT. This keeps registration and token issuance cleanly separated and easy to extend with email verification later.
4. **`403 Forbidden` vs. `404 Not Found` on Cross-User Access:**
   * Returning `403` when a board or pin exists but belongs to a different user (and `404` when the ID doesn't exist) clearly demonstrates ownership enforcement, while `404`-only would hide resource existence.
5. **Backend Proxy for Art Institute of Chicago API:**
   * `GET /search` wraps `api.artic.edu/api/v1/artworks/search`, sends `AIC-User-Agent`, trims fields, constructs IIIF image URLs from `config.iiif_url`, enforces a 10s timeout (`502` on upstream failure), and guards against the API's 1,000-record search pagination cap.
   * *Note:* `api.artic.edu` sits behind Cloudflare and may occasionally challenge automated requests depending on the server IP; the backend catches non-200 responses cleanly and returns a structured `502` error to the UI.
6. **Composite Unique Constraint (`UNIQUE(board_id, external_id)`):**
   * Prevents the same artwork from being pinned twice to the same board at the database level (returning `409 Conflict`), while still allowing the same artwork to be pinned to *different* boards.

---

## What Was Not Finished & What I Would Do Next

* **Not implemented (intentionally scoped out to keep core solid):**
  * Public read-only share links for boards
  * Pin tags / drag-and-drop reordering
  * Alembic versioned migrations (used `schema.sql` + SQLAlchemy `create_all`)
* **Next steps for production:**
  1. Move frontend & backend under a shared domain and switch to `HttpOnly` cookies + refresh token rotation.
  2. Add **Alembic** for incremental schema migrations.
  3. Add server-side caching (e.g. Redis or short TTL in-memory cache) for `GET /search` queries and rate limiting on `/auth/*`.
  4. Add frontend component/E2E tests (Playwright/Vitest).

---

## AI Tool Disclosure

* **Part A (`APTITUDE.md`):** Completed strictly **closed-book** in one 40-minute sitting with no search, no AI tools, and no running code.
* **Part B (Mood Board app):** Used **Antigravity AI coding assistant** to help plan the architecture, scaffold FastAPI/React boilerplate, write unit tests (`backend/tests/test_api.py`), and draft documentation. All code, API contracts, database schema, and trade-offs were reviewed and verified locally.
