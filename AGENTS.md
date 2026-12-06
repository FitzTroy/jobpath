# AGENTS.md — JobPath

Guidance for AI coding agents (Codex, Claude Code, Copilot and others) working in this repository. Humans should start with [README.md](README.md).

## What this project is

JobPath is a PSF-AAI–aligned career decision support system. It has three deployable apps:

| App | Path | Stack | Entry point |
|---|---|---|---|
| Web app | `frontend/` | React 19, TypeScript, Vite, Tailwind, Zustand | `src/main.tsx` → `src/app/App.tsx` |
| API | `backend/` | Express 5, TypeScript (ESM), Mongoose | `src/server.ts` |
| ML + password service | `Python/` | FastAPI, scikit-learn | `app.main:app` |

Full architecture: [`docs/architecture.md`](docs/architecture.md). Workflows: [`scripts/README.md`](scripts/README.md). Deployment: [`infra/README.md`](infra/README.md).

## Commands

Run from the folder shown.

| Task | Command |
|---|---|
| Frontend dev server (port 5173) | `cd frontend && npm run dev` |
| Frontend type check | `cd frontend && npx tsc -b` |
| Frontend lint | `cd frontend && npm run lint` |
| Frontend build | `cd frontend && npm run build` |
| API dev server (port 5000) | `cd backend && npm run dev` |
| API tests | `cd backend && npm test` |
| API build | `cd backend && npm run build` |
| Python service (port 8000) | `cd Python && uvicorn app.main:app --reload --port 8000` |
| Python tests | `cd Python && python -m unittest discover -s tests -v` |
| Train / inspect the model | `python Python/scripts/train.py --summary-only` (from the repo root) |

**Before finishing a change, run the type check, lint and tests for every app you touched.**

## Code organisation rules

**Frontend (`frontend/src`):** organised by feature.
- Feature code goes in `features/<auth|account|careers|skills|cv|content>/`.
- Shared code goes in `components/shared`, `services/api`, `store/<domain>`, `types` and `utils`.
- Shared code must never import a feature page.
- Browser routes are defined **only** in `src/app/routes.tsx`.

**Backend (`backend/src`):** organised by domain module.
- Modules are `modules/<auth|careers|skills|assessments|recommendations>/`, with controllers, routes, services and tests kept together.
- A module must not import another module's controllers or routes. Shared code lives in `models/`, `config/`, `constants/` and `utils/`.
- Express mount points are defined **only** in `src/server.ts`.

**Python (`Python/app`):** organised by ML lifecycle.
- `api/` (routes), `schemas/`, `inference/`, `training/`, `explainability/` and `services/` (catalog).

## Do not break these

- **External contracts:** `/api/...` Express paths, FastAPI prefixes (`/ml`, password routes) and frontend routes must stay stable during refactors.
- **`backend/data/`** holds runtime reference data and persisted models. The Python service resolves paths to it explicitly. Don't move or rename these files without updating that path resolution and the deployment setup.
- **`artifacts/`** is generated output. Never import it as source code. Put new reports in a named subfolder of `artifacts/`.
- **`frontend/src/pages/pagesformat(do not touch).tsx`** is a legacy reference file. Don't edit, import or delete it.
- **Model files** (`*.joblib`, `recommendation-model.v3*.json`): only regenerate them with `Python/scripts/train.py`, and say so in the commit message.

## Secrets and environment

- Never commit `.env` files or real secrets. The variable names are documented in the README. `frontend/.env.production` contains only public service URLs.
- `JWT_SECRET` and `MONGO_CONNECTION_STRING` are server-only. Never expose them to the frontend.

## Commits and pull requests

- Use Conventional Commit messages (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`).
- Keep pull requests focused on one app or feature where possible, and describe how you verified the change.
