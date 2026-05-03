# Sprint Oracle — Backend reference

Two independent backend services + the SQL schema. The live frontend in this Lovable project mirrors the same estimation formula client-side so you can demo without the backend running.

```
backend/
├── schema.sql                # Postgres / MariaDB tables + seed data
├── estimator/                # Python Flask analytical engine
│   ├── app.py
│   └── requirements.txt
└── api/                      # Node.js + TypeScript + Express gateway
    ├── server.ts
    ├── package.json
    └── tsconfig.json
```

## Architecture

```
Browser ──HTTPS──▶  Node API (Express, JWT)  ──HTTP──▶  Flask /predict
                          │                                 │
                          ▼                                 ▼
                    Postgres / MariaDB              Keyword NLP + formula
```

Formula (shared by both Flask and the frontend mirror):

```
Estimate = (α · Complexity) + (β · HistoricalAvg) · (1 + γ · Workload)
α = 1.4   β = 0.6   γ = 0.5
```

## 1 · Database

```bash
createdb sprintoracle
psql sprintoracle -f backend/schema.sql
```

## 2 · Python analytical engine

```bash
cd backend/estimator
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
python app.py            # http://localhost:5001
```

Quick test:

```bash
curl -s localhost:5001/predict -H 'content-type: application/json' \
  -d '{"text_description":"Refactor the auth API and database migration","historical_avg":7.4,"workload":0.55}'
```

## 3 · Node API gateway

```bash
cd backend/api
npm install
JWT_SECRET=dev FLASK_URL=http://localhost:5001 \
DATABASE_URL=postgres://localhost/sprintoracle \
npm run dev              # http://localhost:4000
```

Endpoints:

| Method | Path                     | Auth | Description                              |
|-------:|--------------------------|------|------------------------------------------|
| POST   | `/api/auth/signup`       | —    | Create user, returns JWT                 |
| POST   | `/api/auth/login`        | —    | Login, returns JWT                       |
| GET    | `/api/developers`        | JWT  | List developers + workload               |
| GET    | `/api/tasks`             | JWT  | List recent tasks                        |
| POST   | `/api/tasks/estimate`    | JWT  | Fetch dev → call Flask → persist + return |

## 4 · Run everything together

From repo root, with two terminals (or use a tool like `concurrently` / `tmuxp`):

```bash
# terminal 1
cd backend/estimator && python app.py
# terminal 2
cd backend/api && npm run dev
# terminal 3 — frontend
bun install && bun run dev
```

Optional one-liner with `concurrently`:

```bash
npx concurrently \
  "cd backend/estimator && python app.py" \
  "cd backend/api && npm run dev" \
  "bun run dev"
```

## 5 · Frontend (this Lovable project)

The React/TanStack Start frontend lives in `src/`. It uses `src/lib/estimator.ts`, an exact mirror of the Flask formula, so the dashboard works as a self-contained demo. To wire it to the real backend, replace the call in `src/components/EstimateForm.tsx` with a `fetch("http://localhost:4000/api/tasks/estimate", …)` and store the JWT from `/api/auth/login`.
