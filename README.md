# Health Monitor

Multi-tenant API uptime monitoring system.

- **Backend (Go + Gin + GORM + MySQL)**: `cmd/server/main.go`, `internal/`
- **Frontend (React + Vite + TypeScript + Tailwind)**: [`web/`](web/README.md)

## Run the web UI

```bash
cd web
npm install
npm run dev            # proxies /v1 to http://localhost:8080
```

For instant visual testing without MySQL, use the built-in mock API:

```bash
cd web
npm run mock
# in a second terminal
$env:VITE_PROXY_TARGET='http://localhost:8081'; npm run dev
```

See [`web/README.md`](web/README.md) for demo credentials, configuration, and backend API compatibility notes.
