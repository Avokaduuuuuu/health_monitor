package service

import (
	"time"

	"github.com/Avokaduuuuuu/health_monitor/internal/exception"
	"github.com/Avokaduuuuuu/health_monitor/internal/model"
	"github.com/Avokaduuuuuu/health_monitor/internal/model/dto/req"
	"github.com/Avokaduuuuuu/health_monitor/internal/repo"
)

type IMonitorService interface {
	Create(req req.CreateMonitorRequest, userId uint64) error
}

type monitorService struct {
	monitorRepo repo.IMonitorRepository
	userRepo    repo.IUserRepository
}

func (ms *monitorService) Create(req req.CreateMonitorRequest, userId uint64) error {
	user, err := ms.userRepo.GetById(userId)

	if err != nil {
		return exception.NotFound(404, "User not found")
	}

	newMonitor := model.Monitor{
		Name:            req.Name,
		URL:             req.URL,
		Method:          req.Method,
		IntervalSeconds: req.IntervalSeconds,
		TimeoutSeconds:  req.TimeoutSeconds,
		UserId:          user.ID,
		NextCheckAt:     time.Now().AddDate(0, 0, 10),
	}

	ms.monitorRepo.Create(&newMonitor)

	return nil
}

func NewMonitorService(
	monitorRepo repo.IMonitorRepository,
	userRepo repo.IUserRepository,
) IMonitorService {
	return &monitorService{
		monitorRepo: monitorRepo,
		userRepo:    userRepo,
	}
}
