# Contributing

Thanks for considering a contribution. This project has three parts, each
independently runnable:

```
server/      Node/Express + MongoDB API (auth, resume parsing, form-field mapping)
client/      React (Vite) dashboard
extension/   Chrome extension (Manifest V3) that fills forms on job sites
```

## Getting set up

1. Fork and clone the repo.
2. Follow the setup steps in the root `README.md` for whichever part(s)
   you're working on — you don't need all three running to contribute to one.
3. Copy `.env.example` → `.env` in `server/` and `client/` and fill in your
   own MongoDB URI / Claude API key for local testing. **Never commit `.env`.**

## Making a change

1. Create a branch: `git checkout -b fix/short-description`.
2. Keep PRs focused — one logical change per PR is much easier to review
   than a bundle of unrelated fixes.
3. Match the existing style (plain JS/JSX, no framework-specific linting
   config yet — if you want to add ESLint/Prettier config project-wide,
   that's a welcome PR on its own).
4. Test manually against a real job application form where practical —
   there's no automated test suite yet (see "Good first issues" below).
5. Open a PR against `main` with a description of what changed and why.
   Screenshots or a short clip are appreciated for anything UI-facing.

## Good first issues / areas that need help

- **Automated tests**: none exist yet, for any of the three parts. Unit
  tests around `extractJson`/prompt-building in `server/src/utils/claude.js`
  or the field-collection logic in `extension/content.js` would be a great
  start.
- **iframe support** in the extension (Workday and others render forms
  inside iframes — see the "Known limitations" section of `extension/README.md`).
- **Multi-step / dynamically-revealed form fields.**
- **Password reset flow** on the backend (`server/src/routes/auth.js`
  currently has signup/login only).
- **Rate limiting** per user on `/resume/parse` and `/fields/map`.
- **PDF parsing on the React dashboard** (currently only the extension
  extracts PDF text locally, via `extension/lib/pdfjs`).

## Reporting bugs / requesting features

Open a GitHub issue. For bugs, include: which part (server/client/extension),
steps to reproduce, what you expected, what happened instead, and browser/
Node version if relevant. Screenshots help a lot for extension form-fill
issues, since the "wrong field got the wrong value" class of bug is otherwise
hard to describe precisely.

## Security

If you find a security issue (e.g. a way to bypass auth, leak another user's
profile data, or exfiltrate API keys), please **don't** open a public issue —
see `SECURITY.md` for how to report it privately.

## Code of conduct

This project follows the [Contributor Covenant](CODE_OF_CONDUCT.md). Be kind.
