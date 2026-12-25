# Project Context & Agent Rules

## Project Overview

**Thera-Link** is a therapy staffing, recruitment, and matching platform connecting therapy centres/organizations, therapists, families, and recruitment partners, supported by an internal staff/admin console.

## Tech Stack

- **Backend**: Python (`backend/thera/` virtualenv), Django 6.1, Django REST Framework 3.17.2 (`TokenAuthentication`, `SessionAuthentication`), `django-cors-headers` 4.9.0, Razorpay 2.0.1, SQLite (`db.sqlite3` default) or PostgreSQL via `DATABASE_URL`, Gunicorn 21.2.0.
- **Frontend**: React 19.2, TypeScript ~6.0, Vite 8.2, React Router DOM 7.18, Tailwind CSS v4 (`@tailwindcss/vite`, `@theme` tokens in `frontend/src/styles/globals.css`), `shadcn` (`radix-nova` style) / `radix-ui`, `lucide-react`, `framer-motion`.
- **Linting & Testing**: `oxlint` (frontend), Django `APITestCase` (`manage.py test`), Playwright 1.62 (`frontend/tests/*.spec.ts`).
- **Deployment**: Vercel SPA (`frontend/vercel.json` rewrites all routes to `/index.html`).

## Folder Structure

```text
e:\Thera-Link\
├── AGENTS.md                        # Project context and agent rules
├── backend/
│   ├── requirements.txt             # Python dependencies
│   ├── thera/                       # Local Python virtual environment (gitignored)
│   └── Thera_Project/
│       ├── manage.py
│       ├── .env                     # Local environment variables (gitignored)
│       ├── db.sqlite3               # Local SQLite database (gitignored)
│       ├── media/                   # Uploaded media files (gitignored)
│       ├── Thera_Project/           # Django settings, root urls, wsgi/asgi
│       └── Thera_App/               # Core app: models, serializers, views, urls,
│                                    # permissions, payments, admin, tests, migrations/
├── frontend/
│   ├── package.json                 # Scripts: dev, build, lint, preview
│   ├── playwright.config.ts         # E2E config (testDir: ./tests, workers: 1)
│   ├── vite.config.ts               # Vite + React + Tailwind + @ alias -> ./src
│   ├── tsconfig.app.json            # Strict TS config with @/* path alias
│   ├── .oxlintrc.json               # oxlint rules (react, typescript, oxc)
│   ├── components.json              # shadcn/ui configuration
│   ├── vercel.json                  # SPA fallback rewrites
│   ├── tests/                       # Playwright E2E specs (*.spec.ts)
│   └── src/
│       ├── App.tsx                  # BrowserRouter route definitions
│       ├── main.tsx                 # App entry point
│       ├── api/                     # client.ts + domain API modules
│       ├── components/
│       │   ├── auth/                # ProtectedRoute guards (Centre, Partner, Therapist)
│       │   ├── layout/              # PageShell, SiteHeader, SiteFooter, AdminLayout
│       │   └── ui/                  # Reusable UI primitives (Button, Card, Input, etc.)
│       ├── features/                # Feature modules (inquiries, showcase, therapist, vacancies)
│       ├── lib/utils.ts             # Class/utility helpers
│       ├── pages/                   # Route page components + barrel index.ts
│       └── styles/globals.css       # Tailwind v4 @theme palette, fonts, spacing
└── _bmad-output/                    # Planning artifacts, PRDs, UX, architecture, epics/stories
```

## Architecture & Key Conventions

- **API Versioning & Base URL**: All backend endpoints are mounted under `/api/v1/` (`Thera_Project/urls.py` -> `Thera_App/urls.py`). Frontend `API_BASE_URL` in `frontend/src/api/client.ts` reads `VITE_API_URL` and defaults to `http://localhost:8000/api/v1`.
- **Multi-Portal Auth & Permissions**:
  - Uses DRF `TokenAuthentication`. `apiRequest()` in `frontend/src/api/client.ts` attaches `Authorization: Token <token>` and handles `401` redirects based on endpoint prefix:
    - `/admin/*` -> `theralink_admin_token` (login at `/auth/login/`, redirects to `/admin/login`)
    - `/therapist/*` -> `theralink_therapist_token` (OTP registration/login, `IsVerifiedTherapist`)
    - `/centre/*` -> `theralink_centre_token` (`IsCentreUser`, `IsVerifiedCentre`)
    - `/partner/*` (fallback) -> `theralink_partner_token` (Razorpay subscription, `IsSubscribedPartner`)
  - When sending `FormData`, pass it as `options.body` without setting `Content-Type` manually so the browser sets the multipart boundary.
- **Backend Models** (`backend/Thera_Project/Thera_App/models.py`): `Vacancy`, `Inquiry`, `PartnerProfile`, `PartnerSubscription`, `RazorpayPayment`, `Candidate`, `CandidateRequest`, `Testimonial`, `PartnerCentre`, `FAQ`, `BlogArticle`, `TherapistProfile`, `TherapistCertificate`, `TherapistOTP`, `SavedJob`, `JobApplication`, `JobAlertPreference`, `CentreProfile`.
- **Frontend Conventions**:
  - Use `@/*` alias for imports under `frontend/src/`.
  - Reuse `src/components/ui/` primitives and Tailwind v4 `@theme` tokens from `src/styles/globals.css`.
  - Respect `tsconfig.app.json` strict flags: `noUnusedLocals`, `noUnusedParameters`, `verbatimModuleSyntax`, `erasableSyntaxOnly`.
  - Keep component exports compatible with `react/only-export-components` in `.oxlintrc.json`.
  - Wrap public/auth pages in `PageShell` and protected dashboards in their respective `*ProtectedRoute` in `frontend/src/App.tsx`.

## Commands

### Backend (run from repo root `e:\Thera-Link`)

- **Run dev server**: `backend\thera\Scripts\python.exe backend\Thera_Project\manage.py runserver`
- **Run all backend tests**: `backend\thera\Scripts\python.exe backend\Thera_Project\manage.py test Thera_App`
- **Make / apply migrations**: `backend\thera\Scripts\python.exe backend\Thera_Project\manage.py makemigrations` and `migrate`

### Frontend (run from `e:\Thera-Link\frontend`)

- **Run dev server**: `npm run dev`
- **Lint**: `npm run lint` (`oxlint`)
- **Typecheck & build**: `npm run build` (`tsc -b && vite build`)
- **Playwright E2E (headed)**: `npx playwright test tests/<spec>.spec.ts --headed --project=chromium`
- **Live Vercel smoke suite**: `$env:PLAYWRIGHT_BASE_URL="https://thera-link-seven.vercel.app"; npx playwright test tests/live-vercel.spec.ts --headed --project=chromium`

## BMAD Agents

This project uses the BMAD Method. Use the matching agent for each type of work:

| Work | Agent | Skill |
| --- | --- | --- |
| Research, ideas, product brief | Mary (Analyst) | `bmad-agent-analyst` |
| Product planning, requirements | John (Product Manager) | `bmad-agent-pm` |
| Stories and tickets | Sofia (Product Owner) | `bmad-agent-po` |
| Screens and user experience | Sally (UX Designer) | `bmad-agent-ux-designer` |
| Architecture, tech choices | Winston (Architect) | `bmad-agent-architect` |
| Code, code review, tests | Amelia (Developer) | `bmad-agent-dev` |

- Load the matching skill before starting work. Do not imitate an agent from memory.
- Skill names differ between BMAD versions. If a name above is not installed, use the installed BMAD skill for the same role. If there is none, stop and tell the user.
- Use one agent at a time and say which agent is active.
- Read the existing planning files in `_bmad-output/` before creating new ones. Do not overwrite them without approval.
- Do not write code for a new feature until the user has approved its requirements and architecture.
- Small fixes can go straight to the Developer agent.
- The Development, Testing, and Security and Safety rules below apply to every BMAD agent.

## Development

- Follow Karpathy coding principles (`karpathy-guidelines` skill).
- Understand the requirement before making changes.
- Inspect existing code and follow the existing architecture.
- Keep solutions simple, clean, and maintainable.
- Fix the root cause, not just the symptoms.
- Avoid unnecessary dependencies and unrelated changes.
- Preserve existing functionality.

## Testing

- Use Playwright for UI and end-to-end testing.
- Run headed Playwright tests for affected user flows.
- Perform targeted gap testing after every functional change.
- Test directly impacted existing functionality.
- Run relevant unit, integration, lint, and build checks.
- Run full regression testing before production releases.
- Fix failures and retest before marking tasks as complete.
- Never report unverified tests as passed.
- After committing and pushing to `developer`, use the BMAD QA skill (`bmad-qa-generate-e2e-tests`) to write a targeted live-website Playwright test case for the implemented feature in `frontend/tests/live-vercel.spec.ts`, run it headed against `https://thera-link-seven.vercel.app`, and report the test results in table format.
- If the live-website tests pass, automatically proceed to implement the next story in sequence (unless a user decision is needed).

## Security and Safety

- Follow security best practices.
- Never hardcode credentials or secrets.
- Never perform destructive database operations without approval.
- Never deploy to production without explicit approval.
- After all relevant tests, lint, and build checks pass, commit changes and push to `developer`.

## Communication

- Use Caveman skill (`caveman`) for concise communication.
- Explain everything in simple English.
- Write code, comments, and documentation in English.

## Task Completion

After completing each task, report:

- What was changed.
- Testing results (in table format).
- Remaining issues, if any.
