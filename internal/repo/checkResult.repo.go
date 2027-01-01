package repo

import (
	"github.com/Avokaduuuuuu/health_monitor/internal/model"
	"gorm.io/gorm"
)

type ICheckResultRepository interface {
	Create(result *model.CheckResult) error
}

type checkResultRepository struct {
	db *gorm.DB
}

func (crr *checkResultRepository) Create(result *model.CheckResult) error {
	return crr.db.Create(result).Error
}

func NewCheckResultRepository(
	db *gorm.DB,
) ICheckResultRepository {
	return &checkResultRepository{
		db: db,
	}
}
