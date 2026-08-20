# Resume Autofill (AI) — Chrome Extension Starter

## What this does
1. You sign up / log in (same account as the React dashboard). Your resume
   profile lives in MongoDB via the Node/Express backend, not just this browser.
2. Upload your resume (PDF or text) once. Claude parses it into a structured
   profile, saved server-side.
3. On any job application page, click **Fill this page**. The content script scans
   visible form fields, sends a lightweight description of them (labels, types,
   dropdown options — not the whole page) to your backend, which asks Claude for
   a field→value mapping, and fills the form.

## Setup
1. Deploy the companion backend first — see the root `README.md` and
   `../server/README.md` (Node/Express + MongoDB, free on Render + Atlas).
   You'll get a server URL.
2. Go to `chrome://extensions`, enable **Developer mode** (top right).
3. Click **Load unpacked**, select this folder.
4. Click the extension icon, paste the server URL, enter your email/password
   (same account works on the React dashboard), click **Log in**.
5. Upload your resume PDF (or paste resume text), click **Parse resume**.
6. Go to a job application page, click the extension icon, click **Fill this page**.

## How the pieces fit together
- `background.js` — calls your Node/Express backend with a JWT (obtained at
  login). No Claude API key or database credentials live in the extension.
- `popup.js` — UI logic; extracts PDF text locally using a bundled copy of
  pdf.js (`lib/pdfjs/`) so your resume file never has to leave the browser
  except as plain text sent to your backend for parsing.
- `content.js` — injected **on demand** (only when you click "Fill this page",
  not on every page you visit) into the active tab. Scans form fields, tags
  them with a temporary `data-autofill-id`, and fills values back in using
  React/Vue-safe native setters so controlled inputs pick up the change.

## Known limitations you'll likely want to fix next
- **iframes**: Workday and some other portals render the application form
  inside an `<iframe>`. `chrome.scripting.executeScript` with `files` only
  hits the top frame by default — add `"allFrames": true` to the injection
  call and repeat the field-scan per frame if you hit this.
- **Multi-step forms / dynamically loaded fields**: some portals reveal new
  fields as you fill earlier ones (e.g. "Add another job"). You may want to
  re-run the fill after each step rather than expecting one pass to catch
  everything.
- **File upload fields** (attach resume/cover letter) can't be filled
  programmatically for security reasons in any browser — you'll still need to
  attach those manually.
- **Sensitive EEO questions** (race, disability, veteran status) are
  deliberately left unmapped in the prompt — the model is told not to guess
  these. Decide deliberately whether you want to automate them.
- **Rate limits / cost**: each "Fill this page" click is one Claude API call.
  Fine for personal use; if you scale this up, add caching per-domain so you
  don't re-map the same portal's field structure every time.

## A note on site terms of service
Many job boards and applicant tracking systems (Greenhouse, Lever, Workday,
LinkedIn, etc.) have terms of service that restrict automated form submission
or scripted interaction with their pages. This tool is scoped to *filling
fields you then review and submit yourself* — worth reading the ToS of any
site you plan to use it on regularly, especially if you'd ever want to
auto-submit rather than just auto-fill.
