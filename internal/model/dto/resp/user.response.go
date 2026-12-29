package resp

import (
	"time"
)

type UserResponse struct {
	ID        uint              `json:"id"`
	Email     string            `json:"email"`
	Password  string            `json:"password"`
	CreatedAt time.Time         `json:"createdAt"`
	UpdatedAt time.Time         `json:"updatedAt"`
	Monitors  []MonitorResponse `json:"monitors"`
}
