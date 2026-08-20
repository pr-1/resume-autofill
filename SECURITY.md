# Security Policy

## Reporting a vulnerability

If you find a security issue — auth bypass, cross-user data leakage, a way to
extract API keys/secrets, XSS in the extension or dashboard, etc. — please
**do not open a public GitHub issue**.

Instead, use GitHub's private vulnerability reporting (Security tab →
"Report a vulnerability") if enabled on this repo, or contact a maintainer
directly. Include:
- What part is affected (server / client / extension)
- Steps to reproduce
- What impact you believe it has

We'll acknowledge reports as promptly as we can and credit you in the fix
unless you'd prefer otherwise.

## Notes on this project's design

- The server never returns another user's data; every query is scoped by
  the authenticated user's ID from the JWT (`req.userId`).
- The Claude API key and MongoDB credentials live only in server-side env
  vars — the client and extension never see them.
- The extension stores a JWT in `chrome.storage.local`, scoped to the
  extension itself (not accessible to web pages).
- Job-application form data the extension fills is only ever sent to your
  own backend, not to any third party beyond Anthropic's API (for the
  field-mapping call) and your MongoDB instance.
