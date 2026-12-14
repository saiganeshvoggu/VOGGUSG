# Test results (14 December 2026)

| Check | Result |
|---|---|
| ESLint | Pass |
| TypeScript (`tsc --noEmit`) | Pass |
| Unit and database-policy tests (Vitest, migration run in PGlite with Supabase stubs) | 18/18 pass |
| Production build | Pass |
| Browser smoke test (Chromium; 1440, 768, 375 px; without Supabase) | All checks pass |
| `npm audit` at install | 0 vulnerabilities |

## Not tested

These need a real Supabase project or deployment:

- Admin sign-in, create/edit/delete, image and resume upload
- Contact message delivery, live rate limiting, Resend email
- Storage behaviour (the storage tables are stubbed in tests)
- Vercel deployment, Core Web Vitals / Lighthouse, Windows

A local Supabase test stack was attempted and blocked by the build environment's safety check, so the admin flows are verified only by types, build, unit tests and database-policy tests. Use the checklist in README.md.
