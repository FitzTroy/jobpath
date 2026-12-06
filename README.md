<div align="center">

# 🧭 JobPath

**A Philippine Skills Framework–aligned career decision support system for Analytics & AI roles**

🏆 *Best Thesis — Behavioral, Human, and Social Analytics, CS Expo 2026, FEU Institute of Technology*
🎤 *Presented at AICON Manila 2026*

[![Live Demo](https://img.shields.io/badge/Live_Demo-jobpath--graymen.vercel.app-000?style=for-the-badge&logo=vercel)](https://jobpath-graymen.vercel.app)

![React](https://img.shields.io/badge/React_19-20232A?logo=react&logoColor=61DAFB)
![TypeScript](https://img.shields.io/badge/TypeScript-3178C6?logo=typescript&logoColor=white)
![Express](https://img.shields.io/badge/Express_5-000000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-47A248?logo=mongodb&logoColor=white)
![FastAPI](https://img.shields.io/badge/FastAPI-009688?logo=fastapi&logoColor=white)
![scikit-learn](https://img.shields.io/badge/scikit--learn-F7931E?logo=scikitlearn&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-06B6D4?logo=tailwindcss&logoColor=white)

<br>

<img src="docs/images/jobpath-home.png" alt="JobPath home page" width="900">

</div>

---

## 📌 Overview

Students and early-career professionals often don't know which Analytics & AI role fits them, or what skills they still need to get there. **JobPath** answers both questions. It maps **94 competencies** from the **Philippine Skills Framework for Analytics and AI (PSF-AAI)** to **31 career roles**. Users take a skills assessment or upload their CV, and JobPath gives them **ranked career recommendations**, a **skill-gap breakdown**, and a **career ladder** showing where they stand.

JobPath was built as an undergraduate thesis by team **Gray Men** at FEU Institute of Technology.

## 🎯 Goals

- **Make career guidance evidence-based:** ground every recommendation in the official PSF-AAI competency framework instead of guesswork.
- **Show the gap, not just the job:** tell users exactly which functional and enabling skills to build next.
- **Keep the model explainable:** show *why* a role was recommended, not only a score.
- **Support curriculum planning:** give educators a view of how skills map to industry roles.

## ✨ Key Features

| Feature | Description |
|---|---|
| 🧪 **Skills Assessment** | Career-specific questions scored against PSF proficiency levels |
| 📄 **CV Upload & Analysis** | Upload a PDF or DOCX CV; JobPath extracts skills and matches them to roles |
| 🤖 **ML Recommendations** | Ensemble of Logistic Regression, Random Forest, and Gradient Boosting returns ranked roles |
| 🔍 **Explainability** | Per-recommendation reasons and model details on the results page |
| 🗺️ **Career & Skill Maps** | Browse all 31 roles, their career paths, and the 94 competencies |
| 📈 **Career Ladder Timeline** | See where a user sits on a career track and the next level up |
| 📚 **PQF & Proficiency References** | Philippine Qualifications Framework level and proficiency descriptions |
| 🔐 **Accounts** | JWT auth, password-strength checks, security-question recovery, saved results |

## 📊 Results & Impact

| Metric | Result |
|---|---|
| Top-1 accuracy (ensemble, 1,000 synthetic profiles) | **98.5%** |
| Top-3 accuracy (ensemble, test set) | **100%** |
| Quality rating from 50 students and IT professionals | **4.60 / 5** |
| Recognition | 🏆 Best Thesis, CS Expo 2026 · 🎤 AICON Manila 2026 |

> Accuracy figures come from synthetic-profile testing and do not establish real-world performance.

## 👥 Team — Gray Men

| Member | Role |
|---|---|
| Aaron Rodge O. Silva | Project Manager |
| Dwayne Carmelo M. Mongaya | Developer |
| **Fitz Troy R. Tobias** | Developer |
| Jeanne Maverick V. Velasco | Developer |

### 🙋 My Contributions (Fitz Troy R. Tobias)

- Co-developed the mapping of **94 PSF-AAI competencies to 31 career roles**, the foundation of the recommendation engine
- Built the **Mongo-first recommendation API** and the **analytics results** flow
- Improved **recommendation explainability** and the **results page UX**, so users can see why each role was suggested
- Helped evaluate the system with synthetic profiles and a 50-person user study
- Invited as a guest speaker to present JobPath at **AICON Manila 2026**

## 🏗️ Architecture

```text
┌──────────────┐   VITE_API_URL    ┌─────────────────┐   ML_SERVICE_URL   ┌────────────────────┐
│   Frontend   │ ────────────────▶ │  Express API    │ ─────────────────▶ │  FastAPI ML service │
│ React + Vite │                   │  (TypeScript)   │                    │  scikit-learn       │
└──────┬───────┘                   └────────┬────────┘                    └─────────┬──────────┘
       │ VITE_PASSWORD_API_URL              │ Mongoose                              │ loads
       └─────────────────────────────────▶  ▼                                       ▼
                 password checker      MongoDB                       backend/data (PSF JSON + models)
```

```text
jobpath/
├── frontend/   React 19 + TypeScript + Vite + Tailwind + Zustand (feature-based folders)
├── backend/    Express 5 + TypeScript + Mongoose (auth, careers, skills, assessments, recommendations)
├── Python/     FastAPI service: password checker + /ml recommendation, training, explainability
├── artifacts/  Generated model visualizations and validation reports
├── docs/       Architecture documentation
├── infra/      Deployment and environment guidance
└── scripts/    Cross-app automation and workflow docs
```

More detail: [`docs/architecture.md`](docs/architecture.md) · [`scripts/README.md`](scripts/README.md) · [`infra/README.md`](infra/README.md)

## 🚀 Getting Started

### Prerequisites

- [Node.js](https://nodejs.org/) 20+
- [Python](https://www.python.org/downloads/) 3.11+
- A [MongoDB](https://www.mongodb.com/atlas) connection string

### 1. Clone

```bash
git clone https://github.com/FitzTroy/jobpath.git
cd jobpath
```

### 2. Configure environment variables

**`backend/.env`**

```env
PORT=5000
MONGO_CONNECTION_STRING=your_mongodb_connection_string
JWT_SECRET=replace_this_with_a_long_random_secret
FRONTEND_URL=http://localhost:5173
ML_SERVICE_URL=http://127.0.0.1:8000/ml
RECOMMENDER_FEEDBACK_PATH=./data/recommendation-feedback.jsonl
NODE_ENV=development
# Optional: MONGO_DNS_SERVER=1.1.1.1 for restrictive networks
```

**`frontend/.env`**

```env
VITE_API_URL=http://localhost:5000
VITE_PASSWORD_API_URL=http://127.0.0.1:8000
```

<details>
<summary>Environment variable notes</summary>

- `MONGO_URI` is accepted as a fallback for `MONGO_CONNECTION_STRING`.
- `FRONTEND_URL` can be a comma-separated list of allowed origins. `localhost:5173` and `127.0.0.1:5173` are always allowed in development.
- `NODE_ENV=production` makes auth cookies `secure`.
- Keep `JWT_SECRET` long, random and private.

</details>

### 3. Install dependencies

```bash
cd backend && npm install && cd ..
cd frontend && npm install && cd ..
```

```bash
cd Python
python -m venv .venv
# Windows:      .venv\Scripts\activate
# macOS/Linux:  source .venv/bin/activate
pip install -r requirements.txt
cd ..
```

### 4. Run (three terminals)

```bash
# Terminal 1 – API (http://localhost:5000)
cd backend && npm run dev
```

```bash
# Terminal 2 – Web app (http://localhost:5173)
cd frontend && npm run dev
```

```bash
# Terminal 3 – ML + password service (http://localhost:8000)
cd Python && uvicorn app.main:app --reload --port 8000
```

## 🧪 Testing & Builds

| Task | Command |
|---|---|
| Backend tests | `cd backend && npm test` |
| Python tests | `cd Python && python -m unittest discover -s tests -v` |
| Frontend type check | `cd frontend && npx tsc -b` |
| Frontend production build | `cd frontend && npm run build && npm run preview` |
| Backend build | `cd backend && npm run build` |

## 🧠 Machine Learning Workflows

Run from the repository root:

```bash
python Python/scripts/train.py --summary-only                         # train / inspect the model
python Python/scripts/predict.py --help                               # score a payload locally
python Python/scripts/export_visualization_data.py --out-dir artifacts/model-viz
```

The persisted model lives at `backend/data/recommendation-model.v3.json`. See [`scripts/README.md`](scripts/README.md) for the full training, validation and export guide.

## 🤖 AI-Assisted Development

This repository is set up for AI coding agents:

- [`AGENTS.md`](AGENTS.md) covers the architecture, commands, contracts that must not break, and the rules agents follow (used by Codex and others).
- [`CLAUDE.md`](CLAUDE.md) imports the same rules for Claude Code, so there is one source of truth.

AI agents speed up the work, but every change still goes through type checks, tests and human review.

## 🤝 Contributing

1. Create a branch: `git checkout -b feature/your-feature-name`
2. Commit: `git commit -m "feat: short description"`
3. Push and open a **Pull Request** for review

## 🙏 Acknowledgements

- Competency data: **Philippine Skills Framework for Analytics and AI (PSF-AAI)**
- FEU Institute of Technology, College of Computer Studies
- Original repository: [Neater17/jobpath](https://github.com/Neater17/jobpath)
