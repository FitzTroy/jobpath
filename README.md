# JOB-PATH

## Dependencies
Install:

- Node.js: https://nodejs.org/
- Git: https://git-scm.com/
- Python 3.11+ if you want to run the FastAPI services

## Project Structure

JOB-PATH is split into three deployable applications:

- `frontend/`: React and TypeScript UI organized by feature under `src/features/`
- `backend/`: Express and TypeScript API organized by domain under `src/modules/`
- `Python/`: FastAPI and ML service organized by lifecycle concern under `app/`

Supporting folders:

- `artifacts/`: generated model visualizations and role-validation output
- `docs/`: architecture and engineering documentation
- `scripts/`: repository-wide automation guidance
- `infra/`: deployment and environment guidance

See [`docs/architecture.md`](docs/architecture.md) for detailed ownership and entry points.

## Clone The Repository

```bash
git clone https://github.com/Neater17/jobpath.git
cd jobpath
```

Install the Node.js dependencies:

```powershell
cd frontend
npm install
cd ..\backend
npm install
cd ..
```

## Set Up Environment Variables

### Backend
Inside the `/backend` folder, create a `.env` file:

```env
PORT=5000
MONGO_CONNECTION_STRING=your_mongodb_connection_string
JWT_SECRET=replace_this_with_a_long_random_secret
FRONTEND_URL=http://localhost:5173
MONGO_DNS_SERVER=1.1.1.1
ML_SERVICE_URL=http://127.0.0.1:8000/ml
RECOMMENDER_FEEDBACK_PATH=./data/recommendation-feedback.jsonl
NODE_ENV=development
```

### Frontend
Inside the `/frontend` folder, create a `.env` file:

```env
VITE_API_URL=http://localhost:5000
VITE_PASSWORD_API_URL=http://localhost:8000
```

For variable behavior, production values, CORS, and deployment requirements, see [`infra/README.md`](infra/README.md).

## Python Environment
Activate your existing compatible environment, or create one inside `Python/`:

```bash
cd Python
python -m venv .venv
```

Install the project dependencies into the active environment:

```powershell
python -m pip install -r Python\requirements.txt
```

## Run The App
From the project root, run each service in its own terminal.

### Backend

```bash
cd backend
npm run dev
```

### Frontend

```bash
cd frontend
npm run dev
```

### Python Service

```powershell
cd Python
uvicorn app.main:app --reload --port 8000
```

## Build

Frontend production build:

```bash
cd frontend
npm run build
npm run preview
```

Backend TypeScript build:

```bash
cd backend
npm run build
```

Python test discovery from the `Python` folder:

```bash
python -m unittest discover -s tests -v
```

The frontend can also be type-checked without producing a build:

```bash
cd frontend
npx tsc -b
```

## Create A New Branch
Before making changes, create your own feature branch:

```bash
git checkout -b feature/your-feature-name
```

Example:

```bash
git checkout -b feature/add-login-api
```

Commit and push your changes:

```bash
git add .
git commit -m "Add: short description of feature"
git push origin feature/your-feature-name
```

Then:

1. Go to GitHub
2. Open a **Pull Request**
3. Request a review before merging

## Specialized Workflows

Model training, prediction, assessment-question exports, industry workbook validation, and visualization commands are documented in [`scripts/README.md`](scripts/README.md).

## Deployment And Infrastructure

Service topology, health checks, environment contracts, persistence requirements, and future deployment manifests are documented in [`infra/README.md`](infra/README.md).

## Architecture

Feature ownership, backend modules, Python lifecycle folders, and generated-output placement are documented in [`docs/architecture.md`](docs/architecture.md).
