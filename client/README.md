# Client

React (Vite) dashboard for managing your account and resume profile from a
browser tab — the same account works in the extension.

## Local dev
```bash
npm install
cp .env.example .env    # VITE_API_URL=http://localhost:4000
npm run dev               # http://localhost:5173
```

## Build
```bash
npm run build    # outputs to dist/
```
Deployable to any static host (Render, Vercel, Netlify). Set `VITE_API_URL`
to your deployed server's URL before building.

## Pages
- `Signup` / `Login` — creates a JWT stored in `localStorage`.
- `Dashboard` — upload/paste a resume, see the parsed profile summary.

## Known gap
PDF text extraction isn't wired up here yet — paste resume text or upload a
`.txt` file. The extension does client-side PDF extraction via pdf.js
(`extension/lib/pdfjs`); porting that here is a good first contribution.
