package model

import "time"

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
