package resp

import "time"

type CheckResultResponse struct {
	ID             uint      `json:"id"`
	CheckedAt      time.Time `json:"checkedAt"`
	ResponseTimeMs int       `json:"responseTimeMs"`
	StatusCode     int       `json:"statusCode"`
	IsUp           bool      `json:"isUp"`
	ErrorMessage   string    `json:"errorMessage"`
	MonitorId      uint      `json:"monitorId"`
}
