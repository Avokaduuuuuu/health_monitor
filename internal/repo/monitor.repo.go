package repo

import (
	"github.com/Avokaduuuuuu/health_monitor/internal/model"
	"gorm.io/gorm"
)

type IMonitorRepository interface {
	Create(monitor *model.Monitor)
}

type monitorRepository struct {
	db *gorm.DB
}

func (mr *monitorRepository) Create(monitor *model.Monitor) {
	mr.db.Create(&monitor)
}

func NewMonitorRepository(db *gorm.DB) IMonitorRepository {
	return &monitorRepository{
		db: db,
	}
}
