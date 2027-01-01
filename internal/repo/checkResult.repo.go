package repo

import (
	"github.com/Avokaduuuuuu/health_monitor/internal/model"
	"gorm.io/gorm"
)

type ICheckResultRepository interface {
	Create(result *model.CheckResult) error
	GetByMonitorId(monitorId uint, limit int) ([]model.CheckResult, error)
}

type checkResultRepository struct {
	db *gorm.DB
}

func (crr *checkResultRepository) Create(result *model.CheckResult) error {
	return crr.db.Create(result).Error
}

func (crr *checkResultRepository) GetByMonitorId(monitorId uint, limit int) ([]model.CheckResult, error) {
	var results []model.CheckResult
	err := crr.db.
		Where("monitor_id = ?", monitorId).
		Order("checked_at DESC").
		Limit(limit).
		Find(&results).Error

	if err != nil {
		return nil, err
	}

	return results, nil
}

func NewCheckResultRepository(
	db *gorm.DB,
) ICheckResultRepository {
	return &checkResultRepository{
		db: db,
	}
}
