# crossword-gemma-dashboard

Frontend dashboard for the **Crossword** team's entry in the Google Gemma 4 Developer Agent Competition — an offline coding agent that finds the cause of a reported Python issue and writes a patch that passes the project's own tests.

Repo: https://github.com/ankithakpadiyar17-alt/crossword-gemma-dashboard

> **Mock data — illustrative only, not real results.** All runs, metrics and patches shown here are sample data for UI development. The API schema is a proposed contract, not final.

## First milestone (done)

1. **Overview** — total / successful / failed runs, success rate, per-model pass-rate bars with LoRA adapters, run-outcomes donut, per-repository pass/fail bars, clickable recent-runs list.
2. **Task Explorer** — repository-wise task list, repo chips, search, status/model filters.
3. **Run Details** — full run record around the 5 agent stages:
   - Issue interpretation (expected vs actual)
   - Repository navigation
   - Context discipline (kept/dropped context + token budget)
   - Root cause analysis with `file:line` evidence
   - Verification
   - plus localization confidence, patch diff viewer, per-test results, agent activity timeline.

Later sections (not in this milestone): Model Performance, Agent Activity (standalone), Patch Viewer (standalone), Test Results (standalone).

## Stack

- React 18 + Vite 5
- Tailwind CSS 3
- Recharts (graphs) + Lucide React (icons)
- Axios (backend API integration — wired in `src/api/mockApi.js`, currently returning mock data)

## Setup

```bash
npm install
npm run dev     # start dev server (http://localhost:5173)
npm run build   # production build into dist/
npm run preview # preview the production build
```

Requires Node 18+.

## Switching mock API to the real backend

All data flows through `src/api/mockApi.js`, which mirrors the proposed REST contract:

| Function | Endpoint |
| --- | --- |
| `getOverview()` | `GET /api/dashboard/overview` |
| `getRuns()` | `GET /api/runs` |
| `getRun(runId)` | `GET /api/runs/{run_id}` |
| `getRunTasks(runId)` | `GET /api/runs/{run_id}/tasks` |
| `getTask(taskId)` | `GET /api/tasks/{task_id}` |
| `getExperiments()` | `GET /api/experiments` |
| `getMetrics()` | `GET /api/metrics` |

To switch:

1. Copy `.env.example` to `.env` and set the backend base URL:
   ```bash
   VITE_API_BASE_URL=http://localhost:8000
   ```
2. In `src/api/mockApi.js`, replace each function's mock body with an axios call to the matching endpoint, e.g. `api.get(`/api/runs/${runId}`)`. The axios instance (`api`) is already created there with the env base URL.
3. Keep the same return shapes — the components depend on them.

Sample run `run_001` (model `gemma-4-e4b-it-qat-w4a16-ct`, adapter `localizer_lora`, repo `fastapi`) is the verbatim mock from the spec; the other 7 runs in `src/data/mockRuns.js` follow the same schema.

## Project structure

```
crossword-gemma-dashboard/
├── index.html
├── vite.config.js
├── tailwind.config.js
├── src/
│   ├── main.jsx
│   ├── App.jsx
│   ├── index.css
│   ├── api/mockApi.js      # mock API layer (swap for real backend here)
│   ├── data/mockRuns.js    # 8 mock runs in the proposed schema
│   └── components/
│       ├── Overview.jsx
│       ├── TaskExplorer.jsx
│       └── RunDetails.jsx
└── README.md
```

## Team

- Team **Crossword** — Abhishek Jha (team lead, backend / agent harness), Ankitha Padiyar (frontend dashboard).
