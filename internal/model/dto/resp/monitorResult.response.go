package resp

type MonitorResultsResponse struct {
	MonitorID     uint                  `json:"monitor_id"`
	TotalChecks   int                   `json:"total_checks"`
	UptimePercent float64               `json:"uptime_percent"`
	AvgLatencyMs  int64                 `json:"avg_latency_ms"`
	Results       []CheckResultResponse `json:"results"`
}
