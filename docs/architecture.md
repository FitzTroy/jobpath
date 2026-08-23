# JOB-PATH Repository Architecture

JOB-PATH is organized by deployable application first, then by feature or domain. The repository contains a React frontend, an Express API, and a FastAPI/ML service with shared runtime data and generated analysis output.

## Repository Map

```text
jobpath/
|-- frontend/       React and TypeScript application
|-- backend/        Express and TypeScript API
|-- Python/         FastAPI and recommendation ML service
|-- artifacts/      Generated visualization and validation output
|-- docs/           Architecture and engineering documentation
|-- scripts/        Repository-wide automation guidance
|-- infra/          Deployment and environment guidance
|-- .vscode/        Workspace interpreter and editor configuration
`-- README.md       Project onboarding and local quick start
```

Operational commands belong in [`scripts/README.md`](../scripts/README.md). Deployment topology and environment contracts belong in [`infra/README.md`](../infra/README.md).

## Frontend

`frontend/src` uses feature ownership.

### Application Composition

- `main.tsx` mounts React and imports the global stylesheet.
- `app/providers.tsx` owns application-wide providers, currently `BrowserRouter`.
- `app/App.tsx` composes the shared layout with the route table.
- `app/routes.tsx` defines every public browser route and fallback redirect.
- `components/layout/Layout.tsx` owns the shared header, main wrapper, footer, and global notices.

### Feature Ownership

- `features/auth/` owns login, account creation, password recovery, and security-question constants.
- `features/account/` owns the authenticated account page and saved assessment summaries.
- `features/careers/` owns career browsing, career maps, assessments, results, and career-specific data.
- `features/skills/` owns skill maps, skill references, proficiency descriptions, and the shared skill-detail component.
- `features/cv/` owns CV upload and CV result pages.
- `features/content/` owns home, about, workflow, and curriculum content pages.

### Shared Frontend Code

- `components/shared/` contains application-specific components reused across features.
- `services/api/api.ts` owns Axios clients, API calls, and shared transport types.
- `store/auth/`, `store/careers/`, `store/skills/`, and `store/cv/` own Zustand state by domain.
- `styles/globals.css` contains global theme, scrollbar, layout, control, and dense-table styles.
- `assets/`, `types/`, and `utils/` contain cross-feature resources and helpers.

`frontend/src/pages/pagesformat(do not touch).tsx` is an intentionally retained legacy reference file. It is not imported by the route table or runtime application.

Frontend features may depend on shared components, services, stores, types, and utilities. Shared infrastructure should not import feature pages.

## Backend

`backend/src/server.ts` is the Express runtime entry. It loads environment configuration, connects to MongoDB, initializes the recommendation service, configures CORS and JSON middleware, mounts all existing `/api/...` routes, and starts the HTTP server.

`backend/src/modules` groups code by API domain:

- `auth/` owns user registration, login, logout, account recovery, and security-question handlers.
- `careers/` owns career reference endpoints.
- `skills/` owns functional skills, enabling skills, proficiency levels, and PQF endpoints.
- `assessments/` owns saved assessment-result endpoints.
- `recommendations/` owns recommendation scoring, CV analysis, model metadata, feedback, and Python-service integration.

Controllers, routes, services, types, utilities, and their tests are colocated inside the owning module where applicable. Cross-module infrastructure remains at the top of `backend/src`:

- `config/` contains database configuration.
- `constants/` contains values shared by backend modules.
- `models/` contains Mongoose schemas.
- `utils/` contains authentication and shared data-cache helpers.

`backend/scripts/` contains backend-only maintenance commands. `backend/data/` contains PSF reference JSON, persisted recommendation models, evaluation data, and recommendation feedback used at runtime.

Backend modules may depend on shared models, configuration, constants, and utilities. A module should not import another module's controller or route layer.

## Python Service

`Python/app/main.py` remains the FastAPI deployment entry through `app.main:app`. It configures CORS, exposes `/health`, and includes the password and `/ml` routers from `app/api`.

`Python/app` is separated by ML lifecycle concern:

- `api/` contains FastAPI route adapters.
- `schemas/` contains Pydantic request shapes.
- `inference/` contains the persisted-model recommendation runtime.
- `training/` contains dataset construction, model fitting, evaluation, and persistence.
- `explainability/` contains recommendation interpretation logic.
- `services/` contains the shared career and competency catalog.
- `utils/` is reserved for cross-cutting Python helpers.

Supporting Python folders have separate responsibilities:

- `Python/scripts/` contains training, prediction, workbook validation, and visualization-export commands.
- `Python/tests/` contains recommendation scenario and training tests.
- `Python/notebooks/` contains exploratory visualization notebooks and no runtime source.
- `Python/requirements.txt` pins the FastAPI and ML dependencies.

The Python service reads PSF data and persisted models from `backend/data` by default. Moving those files requires updating the explicit model/data path resolution and deployment persistence strategy together.

## Runtime Flow

1. The browser loads the frontend and calls the Express API through `VITE_API_URL`.
2. Password checks use the FastAPI origin configured by `VITE_PASSWORD_API_URL`.
3. Express recommendation handlers call the FastAPI `/ml` service through `ML_SERVICE_URL`.
4. FastAPI inference loads the persisted model and PSF catalog from `backend/data`.
5. Assessment results and users are stored through MongoDB models in the backend.

Public browser paths live only in `frontend/src/app/routes.tsx`. Express mount points live in `backend/src/server.ts`. FastAPI prefixes live in `Python/app/main.py` and `Python/app/api`. These are external contracts and should remain stable during internal reorganizations.

## Generated And Experimental Files

- `artifacts/model-viz/` contains generated model visualization exports.
- `artifacts/role-validation/` contains generated validation reports and optional score payloads.
- `Python/notebooks/` contains experiments that consume generated artifacts but are not imported by runtime code.
- `backend/data/` contains runtime reference data and persisted model artifacts; it is not a general-purpose report folder.

Generated files must not be imported as source modules. New reports, exports, and visualizations should use an existing category under `artifacts/` or a clearly named new artifact subfolder.

## Change Checklist

When moving code or changing ownership boundaries:

1. Preserve browser route paths, Express mount points, FastAPI prefixes, payload shapes, and store contracts.
2. Update imports, package scripts, tests, README links, and model/data path resolution together.
3. Keep generated output outside source directories.
4. Run the frontend and backend builds plus Python import and test checks.
5. Update this document when entry points, ownership boundaries, or runtime data flow changes.
