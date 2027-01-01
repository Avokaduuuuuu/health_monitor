package repo

import (
	"time"

	"github.com/Avokaduuuuuu/health_monitor/internal/model"
	"gorm.io/gorm"
)

type IMonitorRepository interface {
	Create(monitor *model.Monitor)
	GetDueMonitors(now time.Time, limit int) ([]model.Monitor, error)
	UpdateNextCheck(id uint, nextCheck time.Time) error
	GetByIdAndUserId(id, userId uint) (*model.Monitor, error)
}

type monitorRepository struct {
	db *gorm.DB
}

func (mr *monitorRepository) Create(monitor *model.Monitor) {
	mr.db.Create(&monitor)
}

func (mr *monitorRepository) GetDueMonitors(now time.Time, limit int) ([]model.Monitor, error) {
	var monitors []model.Monitor

	err := mr.db.
		Where("is_active = ? AND next_check_at <= ?", true, now).
		Order("next_check_at ASC").
		Limit(limit).
		Find(&monitors).Error

	return monitors, err
}

func (mr *monitorRepository) UpdateNextCheck(id uint, nextCheck time.Time) error {
	return mr.db.Model(&model.Monitor{}).
		Where("id = ?", id).
		Update("next_check_at", nextCheck).Error
}

func (mr *monitorRepository) GetByIdAndUserId(id, userId uint) (*model.Monitor, error) {
	var monitor model.Monitor

	err := mr.db.
		Where("id = ? AND user_id = ?", id, userId).
		First(&monitor).Error

	if err != nil {
		return nil, err
	}

	return &monitor, nil
}

func NewMonitorRepository(db *gorm.DB) IMonitorRepository {
	return &monitorRepository{
		db: db,
	}
}
