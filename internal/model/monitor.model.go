package model

import (
	"time"

	"github.com/Avokaduuuuuu/health_monitor/internal/model/dto/resp"
)

type Monitor struct {
	ID              uint      `gorm:"primaryKey"`
	Name            string    `gorm:"column:name;size:100;not null"`
	URL             string    `gorm:"column:url;size:2048;not null"`
	Method          string    `gorm:"column:method;size:10;not null"`
	IntervalSeconds uint      `gorm:"column:interval_seconds;not null"`
	TimeoutSeconds  uint      `gorm:"column:timeout_seconds;not null"`
	IsActive        bool      `gorm:"column:is_active;not null;default:true"`
	NextCheckAt     time.Time `gorm:"column:next_check_at;not null"`
	CreatedAt       time.Time `gorm:"column:created_at;not null"`
	UpdatedAt       time.Time `gorm:"column:updated_at;not null"`
	UserId          uint
}

func (m *Monitor) TableName() string {
	return "monitors"
}

func (m *Monitor) ToResponse() *resp.MonitorResponse {
	return &resp.MonitorResponse{
		ID:               m.ID,
		Name:             m.Name,
		URL:              m.URL,
		Method:           m.Method,
		IntervaalSeconds: m.IntervalSeconds,
		TimeoutSeconds:   m.TimeoutSeconds,
		IsActive:         m.IsActive,
		NextCheckAt:      m.NextCheckAt,
		CreatedAt:        m.CreatedAt,
		UpdatedAt:        m.UpdatedAt,
	}
}
