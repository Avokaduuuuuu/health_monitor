package model

import (
	"time"

	"github.com/Avokaduuuuuu/health_monitor/internal/model/dto/resp"
)

type CheckResult struct {
	ID             uint      `gorm:"primaryKey"`
	CheckedAt      time.Time `gorm:"column:checked_at;not null"`
	ResponseTimeMs int       `gorm:"column:latency_ms;not null"`
	StatusCode     int       `gorm:"column:status_code"`
	IsUp           bool      `gorm:"column:is_up;not null"`
	ErrorMessage   string    `gorm:"column:error_message"`
	MonitorId      uint      `gorm:"column:monitor_id"`
}

func (cr *CheckResult) TableName() string {
	return "check_results"
}

func (cr *CheckResult) ToResponse() *resp.CheckResultResponse {
	return &resp.CheckResultResponse{
		ID:             cr.ID,
		CheckedAt:      cr.CheckedAt,
		ResponseTimeMs: cr.ResponseTimeMs,
		StatusCode:     cr.StatusCode,
		IsUp:           cr.IsUp,
		ErrorMessage:   cr.ErrorMessage,
		MonitorId:      cr.MonitorId,
	}
}
