# Server

Node/Express + MongoDB API. Handles accounts, resume parsing, and form-field
mapping. This is the only part of the project that calls the Claude API or
holds any secrets.

## Endpoints
| Method | Path | Auth | Does |
|---|---|---|---|
| POST | `/auth/signup` | — | Create an account, returns a JWT |
| POST | `/auth/login` | — | Log in, returns a JWT |
| POST | `/resume/parse` | Bearer JWT | Parse resume text with Claude, upsert into MongoDB |
| GET | `/resume` | Bearer JWT | Fetch the current user's saved profile |
| POST | `/fields/map` | Bearer JWT | Map a page's form fields to the user's profile |

## Local dev
```bash
npm install
cp .env.example .env
# MONGODB_URI, JWT_SECRET, ANTHROPIC_API_KEY, CLIENT_ORIGIN
npm run dev
```
Runs on `http://localhost:4000` (or `$PORT`).

## Deploying — Render (free)
1. Push this repo to GitHub.
2. [render.com](https://render.com) → New → Web Service → connect the repo,
   set **Root Directory** to `server`.
3. Build command: `npm install`. Start command: `npm start`.
4. Add the env vars from `.env.example` in Render's dashboard.
5. Free tier spins down after ~15 min idle — expect a cold-start delay on
   the first request after a gap.

## MongoDB — Atlas (free)
Free M0 cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas) →
Database Access (add a user) → Network Access (allow your host's IPs, or
`0.0.0.0/0` for simplicity) → Connect → copy the connection string into
`MONGODB_URI`.

## Data model
- `User` — email + bcrypt password hash.
- `Profile` — one per user, the structured resume data Claude extracts
  (personal info, experience, education, skills), plus the raw resume text.
- `FillLog` — one row per "fill this page" click: domain, fields
  total/filled. Foundation for a history view; nothing reads it yet.

## Things that aren't built yet (see root `CONTRIBUTING.md`)
Rate limiting per user, password reset, automated tests.
