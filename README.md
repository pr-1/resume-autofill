# Resume Autofill

Upload your resume once. Let Claude fill out job application forms for you —
review before you submit, never blindly auto-submitted.

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](LICENSE)

## How it works

```
┌─────────────┐      ┌──────────────────┐      ┌─────────────┐
│   Chrome    │      │   Node/Express    │      │  Claude API │
│  Extension  │◄────►│   + MongoDB       │◄────►│             │
│             │      │   (your server)   │      └─────────────┘
└─────────────┘      └──────────────────┘
       ▲                      ▲
       │                      │
  fills forms           ┌──────────┐
  on job sites           │  React   │
                          │Dashboard │
                          └──────────┘
```

1. **Sign up** via the React dashboard or the extension popup (same account).
2. **Upload your resume** (PDF or text). Claude parses it into a structured
   profile, stored in MongoDB.
3. On a job application page, click **Fill this page**. The extension scans
   visible form fields, your server asks Claude to map them to your profile,
   and the extension fills them in. You review and submit yourself.

## Project structure

| Folder | What it is |
|---|---|
| [`server/`](server) | Node/Express + MongoDB API — auth, resume parsing, form-field mapping. The only part that talks to the Claude API and holds secrets. |
| [`client/`](client) | React (Vite) dashboard — manage your account and profile from a browser tab. |
| [`extension/`](extension) | Chrome extension (Manifest V3) — the thing that actually fills forms on job sites. |

Each has its own README with setup details; the quickstart below covers all three.

## Quickstart

**1. MongoDB** — free M0 cluster at [mongodb.com/atlas](https://www.mongodb.com/atlas).

**2. Server**
```bash
cd server
npm install
cp .env.example .env   # fill in MONGODB_URI, JWT_SECRET, ANTHROPIC_API_KEY
npm run dev             # http://localhost:4000
```

**3. Client**
```bash
cd client
npm install
cp .env.example .env    # VITE_API_URL=http://localhost:4000
npm run dev              # http://localhost:5173
```
Sign up, upload/paste a resume, confirm your profile shows up.

**4. Extension**
- `chrome://extensions` → enable Developer mode → **Load unpacked** → select `extension/`.
- Open the popup, enter your server URL (`http://localhost:4000` for local dev), log in with the account from step 3.
- Go to any job application page → **Fill this page**.

## Deploying for free

- **Server**: [Render](https://render.com) free web service tier (spins down after ~15 min idle; a few seconds cold-start on the next request).
- **Client**: any static host (Render/Vercel/Netlify) — `npm run build` in `client/` produces `dist/`.
- **Database**: MongoDB Atlas free M0 tier.

Full steps in `server/README.md`.

## Known limitations

- **iframes**: some ATS platforms (notably Workday) render the application
  form inside an iframe; the extension's current injection only hits the top
  frame.
- **Multi-step forms**: portals that reveal new fields as you fill earlier
  ones (e.g. "Add another job") need the fill re-run per step.
- **File upload fields** (attach resume/cover letter) can't be filled
  programmatically in any browser, by design — you'll still attach those
  by hand.
- **Sensitive EEO questions** (race, disability, veteran status) are
  deliberately left unmapped unless your profile explicitly contains that
  data — the model is instructed not to guess these.
- No automated test suite yet, no password-reset flow yet, no rate limiting
  on the Claude-calling routes yet. See `CONTRIBUTING.md` for the current
  list of good first issues.

## A note on site terms of service

Many job boards and applicant tracking systems (Greenhouse, Lever, Workday,
LinkedIn, etc.) restrict automated interaction with their forms in their
terms of service. This project is scoped to *filling fields for you to
review and submit yourself*, not auto-submission — worth reading the ToS of
any site you use it on regularly.

## Contributing

See [`CONTRIBUTING.md`](CONTRIBUTING.md). Bug reports, feature requests, and
PRs are all welcome — the issue templates will guide you.

## Security

See [`SECURITY.md`](SECURITY.md) for how to report vulnerabilities privately.

## License

[MIT](LICENSE)
