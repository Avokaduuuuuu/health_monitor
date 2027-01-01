/**
 * Optional mock backend for visual testing of the Health Monitor frontend.
 * Mirrors the current Go API contract (envelope + camelCase fields) and
 * simulates periodic check results so charts and auto-refresh can be exercised.
 *
 * Run: node mock-server.mjs   (default port 8081)
 * Then: VITE_PROXY_TARGET=http://localhost:8081 npm run dev
 */
import http from 'node:http'

const PORT = Number(process.env.MOCK_PORT ?? 8081)
const DATA_FILE = new URL('./.mock-data.json', import.meta.url)

const now = () => new Date().toISOString()
const ago = (seconds) => new Date(Date.now() - seconds * 1000).toISOString()

function makeResults(monitorId, count, baseLatency, failRate = 0.05, stepSeconds = 60) {
  const results = []
  for (let i = count; i >= 1; i--) {
    const isUp = Math.random() > failRate
    const statusCode = isUp ? 200 : Math.random() > 0.5 ? 503 : 500
    const responseTimeMs = Math.max(12, Math.round(baseLatency + (Math.random() - 0.5) * baseLatency * 0.6))
    results.push({
      id: monitorId * 10000 + (count - i + 1),
      checkedAt: ago(i * stepSeconds),
      responseTimeMs: isUp ? responseTimeMs : Math.round(responseTimeMs * 0.4),
      statusCode,
      isUp,
      errorMessage: isUp ? '' : `HTTP ${statusCode}: upstream unavailable`,
      monitorId,
    })
  }
  return results
}

function seed() {
  const users = [{ id: 1, email: 'demo@example.com', password: 'demo1234' }]
  const monitors = [
    {
      id: 1,
      name: 'Production API',
      url: 'https://api.example.com/health',
      method: 'GET',
      intervalSec: 60,
      timeoutSec: 10,
      isActive: true,
      userId: 1,
      nextCheckAt: ago(-10),
      createdAt: ago(86400),
      updatedAt: ago(3600),
    },
    {
      id: 2,
      name: 'Auth Service',
      url: 'https://auth.example.com/status',
      method: 'POST',
      intervalSec: 30,
      timeoutSec: 5,
      isActive: true,
      userId: 1,
      nextCheckAt: ago(-5),
      createdAt: ago(43200),
      updatedAt: ago(7200),
    },
    {
      id: 3,
      name: 'Legacy Webhook',
      url: 'https://legacy.example.com/ping',
      method: 'HEAD',
      intervalSec: 300,
      timeoutSec: 10,
      isActive: false,
      userId: 1,
      nextCheckAt: ago(1000),
      createdAt: ago(172800),
      updatedAt: ago(14400),
    },
    {
      id: 4,
      name: 'Staging Gateway',
      url: 'https://staging.example.com/health',
      method: 'GET',
      intervalSec: 120,
      timeoutSec: 10,
      isActive: true,
      userId: 1,
      nextCheckAt: ago(-60),
      createdAt: ago(600),
      updatedAt: ago(600),
    },
  ]
  const results = {
    1: makeResults(1, 60, 140, 0.04, 60),
    2: makeResults(2, 45, 310, 0.11, 30),
    3: makeResults(3, 24, 520, 0.25, 300),
    4: [],
  }
  return { users, monitors, results, nextMonitorId: 5, nextResultId: 100000 }
}

async function loadData() {
  try {
    return JSON.parse(await import('node:fs/promises').then((fs) => fs.readFile(DATA_FILE, 'utf8')))
  } catch {
    return seed()
  }
}

let data = await loadData()
const save = () =>
  import('node:fs/promises').then((fs) =>
    fs.writeFile(DATA_FILE, JSON.stringify(data, null, 2), 'utf8').catch(() => {}),
  )

function send(res, status, body) {
  const payload = body === undefined ? '' : JSON.stringify(body)
  res.writeHead(status, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  })
  res.end(payload)
}

const ok = (res, payload) => send(res, 200, { code: 200, message: 'OK', data: payload })
const fail = (res, status, message, detail = message) =>
  send(res, status, {
    code: status,
    message,
    error: { detail, resolutionLink: '/v1' },
  })

async function readBody(req) {
  const chunks = []
  for await (const chunk of req) chunks.push(chunk)
  try {
    return JSON.parse(Buffer.concat(chunks).toString('utf8') || '{}')
  } catch {
    return {}
  }
}

function authenticate(req) {
  const header = req.headers.authorization ?? ''
  if (!header.startsWith('Bearer mock-token:')) return null
  const userId = Number(header.slice('Bearer mock-token:'.length))
  return data.users.find((u) => u.id === userId) ?? null
}

function simulateCheck(monitor) {
  const isUp = Math.random() > (monitor.name.includes('Legacy') ? 0.3 : 0.08)
  const statusCode = isUp ? 200 : Math.random() > 0.5 ? 503 : 500
  const latency = Math.round(80 + Math.random() * 350)
  const result = {
    id: data.nextResultId++,
    checkedAt: now(),
    responseTimeMs: isUp ? latency : Math.round(latency * 0.4),
    statusCode,
    isUp,
    errorMessage: isUp ? '' : `HTTP ${statusCode}: simulated check failure`,
    monitorId: monitor.id,
  }
  data.results[monitor.id] = [result, ...(data.results[monitor.id] ?? [])].slice(0, 200)
  monitor.nextCheckAt = new Date(Date.now() + monitor.intervalSec * 1000).toISOString()
  return result
}

// Simulate the Go worker producing fresh checks every 5 seconds.
setInterval(() => {
  let changed = false
  for (const m of data.monitors) {
    if (m.isActive) {
      simulateCheck(m)
      changed = true
    }
  }
  if (changed) save()
}, 5000)

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204)

  const url = new URL(req.url ?? '/', `http://localhost:${PORT}`)
  const path = url.pathname.replace(/\/$/, '') || '/'
  const body = ['POST', 'PUT', 'PATCH'].includes(req.method ?? '') ? await readBody(req) : {}

  // Auth
  if (path === '/v1/users/register' && req.method === 'POST') {
    if (!body.email || !body.password) return fail(res, 400, 'Bad Request', 'Email and password are required')
    if (data.users.some((u) => u.email === body.email)) {
      return fail(res, 400, 'Bad Request', 'Email already registered')
    }
    data.users.push({ id: data.users.length + 1, email: body.email, password: body.password })
    await save()
    return send(res, 204)
  }

  if (path === '/v1/users/login' && req.method === 'POST') {
    const user = data.users.find((u) => u.email === body.email)
    if (!user) return fail(res, 404, 'Not Found', `User with email: ${body.email} not found`)
    if (user.password !== body.password) return fail(res, 401, 'Unauthorized', 'Authentication failed')
    return ok(res, { id: user.id, email: user.email, accessToken: `mock-token:${user.id}` })
  }

  const user = authenticate(req)
  if (!user) return fail(res, 401, 'Unauthorized', 'Token is invalid or expired')

  if (path === '/v1/users/me' && req.method === 'GET') {
    return ok(res, { id: user.id, email: user.email })
  }

  // Monitors
  if (path === '/v1/monitors' && req.method === 'GET') {
    return ok(res, data.monitors.filter((m) => m.userId === user.id))
  }

  if (path === '/v1/monitors' && req.method === 'POST') {
    const intervalSec = Number(body.intervalSec ?? body.interval_seconds ?? 60)
    const timeoutSec = Number(body.timeoutSec ?? body.timeout_seconds ?? 10)
    if (!body.name || !body.url || !body.method) {
      return fail(res, 400, 'Bad Request', 'Field: name, url and method are required')
    }
    const monitor = {
      id: data.nextMonitorId++,
      name: body.name,
      url: body.url,
      method: body.method,
      intervalSec,
      timeoutSec,
      isActive: body.isActive ?? body.is_active ?? true,
      userId: user.id,
      nextCheckAt: new Date(Date.now() + 5000).toISOString(),
      createdAt: now(),
      updatedAt: now(),
    }
    data.monitors.push(monitor)
    data.results[monitor.id] = []
    // Give newly created monitors an immediate check for visual feedback.
    simulateCheck(monitor)
    await save()
    return send(res, 200)
  }

  const resultsMatch = path.match(/^\/v1\/monitors\/(\d+)\/results$/)
  if (resultsMatch && req.method === 'GET') {
    const monitorId = Number(resultsMatch[1])
    const monitor = data.monitors.find((m) => m.id === monitorId && m.userId === user.id)
    if (!monitor) return fail(res, 404, 'Not Found', 'Monitor not found')
    const limit = Math.min(200, Math.max(1, Number(url.searchParams.get('limit') ?? 50)))
    const rows = (data.results[monitorId] ?? []).slice(0, limit)
    const upCount = rows.filter((r) => r.isUp).length
    const avgLatencyMs = rows.length
      ? Math.round(rows.reduce((sum, r) => sum + r.responseTimeMs, 0) / rows.length)
      : 0
    return ok(res, {
      monitor_id: monitorId,
      total_checks: rows.length,
      uptime_percent: rows.length ? (upCount / rows.length) * 100 : 0,
      avg_latency_ms: avgLatencyMs,
      results: rows,
    })
  }

  const monitorMatch = path.match(/^\/v1\/monitors\/(\d+)$/)
  if (monitorMatch) {
    const monitorId = Number(monitorMatch[1])
    const index = data.monitors.findIndex((m) => m.id === monitorId && m.userId === user.id)
    if (index === -1) return fail(res, 404, 'Not Found', 'Monitor not found')

    if (req.method === 'PUT') {
      const current = data.monitors[index]
      data.monitors[index] = {
        ...current,
        name: body.name ?? current.name,
        url: body.url ?? current.url,
        method: body.method ?? current.method,
        intervalSec: Number(body.intervalSec ?? body.interval_seconds ?? current.intervalSec),
        timeoutSec: Number(body.timeoutSec ?? body.timeout_seconds ?? current.timeoutSec),
        isActive: body.isActive ?? body.is_active ?? current.isActive,
        updatedAt: now(),
      }
      await save()
      return ok(res, data.monitors[index])
    }

    if (req.method === 'DELETE') {
      data.monitors.splice(index, 1)
      delete data.results[monitorId]
      await save()
      return send(res, 204)
    }
  }

  return fail(res, 404, 'Not Found', `Route ${req.method} ${path} not found`)
})

server.listen(PORT, () => {
  console.log(`[mock] Health Monitor mock API on http://localhost:${PORT}/v1`)
  console.log('[mock] Demo login: demo@example.com / demo1234')
  console.log('[mock] Simulating a check for every active monitor every 5s')
})
