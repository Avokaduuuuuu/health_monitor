package resp

import "time"

type MonitorResponse struct {
	ID               uint      `json:"id"`
	Name             string    `json:"name"`
	URL              string    `json:"url"`
	Method           string    `json:"method"`
	IntervaalSeconds uint      `json:"intervalSec"`
	TimeoutSeconds   uint      `json:"timeoutSec"`
	IsActive         bool      `json:"isActive"`
	NextCheckAt      time.Time `json:"nextCheckAt"`
	CreatedAt        time.Time `json:"createdAt"`
	UpdatedAt        time.Time `json:"updatedAt"`

	Results []CheckResultResponse `json:"checkResults"`
}
