# Health Monitor — Web Frontend

React + Vite + TypeScript dashboard for the Go **Health Monitor** API. Built with Tailwind CSS, TanStack Query, React Router, React Hook Form + Zod, Recharts, Axios, and Sonner.

## Quick start

### Option A — Against the real Go backend

```bash
# Terminal 1 (repo root): requires MySQL from config/local.yaml
make run

# Terminal 2
cd web
npm install
npm run dev
```

Open **http://localhost:5173**. Vite proxies `/v1` → `http://localhost:8080` so no CORS configuration is needed on the Go server.

### Option B — Instant visual testing with the mock backend (no MySQL)

```bash
cd web
npm install
npm run mock
# In another terminal:
$env:VITE_PROXY_TARGET='http://localhost:8081'; npm run dev   # PowerShell
# VITE_PROXY_TARGET=http://localhost:8081 npm run dev          # bash
```

Demo login: `demo@example.com` / `demo1234`. The mock seeds 4 monitors (UP, DOWN, PAUSED, PENDING) and simulates a new check for active monitors every 5 seconds, so charts and auto-refresh can be tested immediately. Reset data by deleting `web/.mock-data.json`.

## Configuration

Copy `.env.example` to `.env.local` if you need overrides:

| Variable | Default | Purpose |
| --- | --- | --- |
| `VITE_API_BASE_URL` | *(empty)* | Prefix for `<base>/v1/...`. Empty uses same-origin + Vite proxy. |
| `VITE_PROXY_TARGET` | `http://localhost:8080` | Where Vite forwards `/v1` requests in dev. |

## Features

- **Auth**: register, login, JWT in `localStorage`, `Authorization: Bearer <token>` interceptor, automatic 401 redirect + toast, logout.
- **Dashboard**: summary KPI cards, monitor table (desktop) / cards (mobile), search-free instant filtering via status badges, create / edit / pause-resume / delete (with confirmation), "Track by ID" for existing database monitors, manual refresh + auto-refresh (off / 15s / 30s / 60s).
- **Detail page** (`/monitors/:id`): Current Status, Uptime %, Avg Latency, Total Checks; Recharts latency-over-time chart; UP/DOWN status history strip; paginated check logs table with status code, latency, result badge, and error messages; results limit selector (20 / 50 / 100 / 200); manual refresh + auto-refresh.
- **UX states**: skeleton loaders, empty states with CTAs, retryable error banners and toasts.
- **Semantic colors**: green UP/2xx, red DOWN/errors, gray/amber PAUSED/PENDING.

## Compatibility with the current Go backend

The SRS describes an API that differs slightly from the code currently in `internal/router`. The frontend works with **both** contracts:

| Concern | Current Go backend | SRS / future backend | Frontend handling |
| --- | --- | --- | --- |
| Auth paths | `/v1/users/login`, `/v1/users/register` | `/v1/auth/login`, `/v1/auth/register` | Tries current path first, falls back on 404 |
| Response envelope | `{code, message, data}` | raw JSON | Unwraps envelope automatically |
| Field naming | `accessToken`, `intervalSec`, `timeoutSec`, `checkedAt`, `responseTimeMs`, `statusCode`, `isUp`, `errorMessage` | `access_token`? / `interval_seconds`, `checked_at`, `response_time_ms`, `is_up`, `error_message` | Normalizes both camelCase and snake_case |
| Monitor fields | `isActive` | `is_active` | Normalizes both |
| List monitors | **not implemented** | `GET /v1/monitors` | Uses API list when present; otherwise shows a "Discovery mode" banner, probes owned IDs via `GET /v1/monitors/:id/results`, and merges monitors created in this browser |
| Update / Delete | **not implemented** | `PUT`/`DELETE /v1/monitors/:id` | Attempts API call; if unsupported, applies change locally with an explanatory toast |

`user_id` is never sent in URLs or request bodies; the backend derives it from the JWT.

### Backend caveats for visual testing

1. `internal/service/monitor.service.go` sets `NextCheckAt: time.Now().AddDate(0, 0, 10)` on creation, so newly created monitors will not be checked for 10 days. Change that to `time.Now()` to see live checks from the Go scheduler.
2. `POST /v1/monitors/` currently returns an empty `200` (no created monitor ID). The frontend re-scans owned monitor IDs via the results endpoint to display newly created monitors.
3. The Go router has no CORS middleware — use the Vite dev proxy (default) rather than pointing `VITE_API_BASE_URL` directly at `http://localhost:8080` from the browser.
