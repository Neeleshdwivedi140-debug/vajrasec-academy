# Security Policy

## Supported Scope
VajraSec Academy is a static, client-side educational platform with **no server backend**, **no remote database**, and **no user credential storage on remote infrastructure**.

## Built-In Security Controls
- Strict `Content-Security-Policy` in `index.html`
- Strict HTML escaping (`src/utils/security.js`) before rendering markdown or user-supplied inputs
- Zero `eval()`, zero dynamic script execution, zero remote tracking analytics
- Optional Bring-Your-Own-Key (BYOK) LLM keys stored strictly inside the user's own browser (`sessionStorage` by default) and stripped during JSON backups
- HTTP security headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`, `HSTS`) configured in `vercel.json` and `netlify.toml`

## Ethical & Legal Notice
All simulated labs run completely offline against mock data. Unauthorized testing against real-world systems is strictly prohibited under India's IT Act 2000 (Sections 43/66), the CFAA, the Computer Misuse Act, and global laws.

## Reporting a Vulnerability
If you discover a bug or client-side security issue, please open a private security advisory in the repository owner's GitHub account or contact the address listed in `src/config/siteConfig.js`.
