package worker

import (
	"context"
	"log"
	"net/http"
	"time"

	"github.com/Avokaduuuuuu/health_monitor/internal/model"
)

type Checker struct {
	client *http.Client
}

func NewChecker() *Checker {
	return &Checker{
		client: &http.Client{
			Timeout: 0,
		},
	}
}

func (c *Checker) Check(ctx context.Context, m model.Monitor) model.CheckResult {
	timeout := time.Duration(m.TimeoutSeconds) * time.Second

	if timeout <= 0 {
		timeout = 10 * time.Second
	}

	reqCtx, cancel := context.WithTimeout(ctx, timeout)

	defer cancel()

	method := m.Method

	if method == "" {
		method = http.MethodGet
	}

	result := model.CheckResult{
		MonitorId: m.ID,
		CheckedAt: time.Now(),
	}

	req, err := http.NewRequestWithContext(reqCtx, method, m.URL, nil)

	if err != nil {
		result.IsUp = false
		result.ErrorMessage = err.Error()
		return result
	}

	start := time.Now()
	resp, err := c.client.Do(req)
	result.ResponseTimeMs = int(time.Since(start).Milliseconds())

	if err != nil {
		result.IsUp = false
		result.ErrorMessage = err.Error()
		return result
	}

	defer resp.Body.Close()

	result.StatusCode = resp.StatusCode
	result.IsUp = resp.StatusCode >= 200 && resp.StatusCode < 300

	log.Printf("[Checker] monitor id=%d url=%s status=%d is_up=%v latency=%dms",
		m.ID, m.URL, result.StatusCode, result.IsUp, result.ResponseTimeMs)

	return result
}
