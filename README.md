# JOYN admin frontend — live tenants

Complete React/Vite source project for the JOYN admin portal. Includes original assets and pages, live admin login with email/password/TOTP, session validation, real business list, filters, summaries, pagination, business details and CSV export.

## Build from source
Node.js 24 LTS recommended.
```sh
npm ci
npm test
npm run build
```
The .env.production file already sets VITE_API_URL=https://api.joynonline.in/api/v1.
No private credentials belong in frontend environment files. Admin credentials are configured only on the backend.
Mock mode is available only in development (VITE_USE_MOCK=1) or tests; never in production.

## Deploy the static build to MilesWeb
1. Confirm the admin domain's document root (NOT the API server root).
2. Back up all existing live files outside the public document root.
3. Upload the contents of dist/ (or use the separate production ZIP). Upload assets before replacing index.html.
4. The build contains a basic .htaccess SPA rewrite rule. If the host already has .htaccess, preserve its directives and merge the SPA rules from htaccess-spa.example; do not blindly overwrite.
5. Remove the uploaded ZIP from the public folder and open the admin site in an incognito window.
6. Sign in using the configured admin email/password and current authenticator code. Verify the live business list and detail page.

No additional Node server is needed for the static frontend. Do not upload the source archive, .env files, or node_modules to the public document root.

## Release scope
The production dashboard redirects to Businesses (/tenants). Only real authentication and read-only tenant functionality is enabled. Mock screens, tenant blocking/device resets and the mock public deletion form are disabled in production until their backend integration is ready. Preserve any existing functional public account deletion page separately before deploying.
The admin API must be deployed and its additive migration completed. Backend and PostgreSQL credentials are not included.

## GitHub review
Commit the source (including public/, src/, test/, package-lock.json and the Vite configuration), not node_modules/ or dist/.
The committed .env.production contains only a public API URL; never add admin passwords, database credentials, private JWT secrets or TOTP seeds there.
Use a separate review branch and pull request against your repository's default branch. Reviewers can install Node 24, run npm ci, npm test and npm run build. For a local mock preview use VITE_USE_MOCK=1 in a private .env.local, then npm run dev. Without that flag the UI connects to the configured live API; do not share live admin credentials with reviewers.
