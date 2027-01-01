package service

import (
	"time"

	"github.com/Avokaduuuuuu/health_monitor/internal/exception"
	"github.com/Avokaduuuuuu/health_monitor/internal/model"
	"github.com/Avokaduuuuuu/health_monitor/internal/model/dto/req"
	"github.com/Avokaduuuuuu/health_monitor/internal/model/dto/resp"
	"github.com/Avokaduuuuuu/health_monitor/internal/repo"
)

type IMonitorService interface {
	Create(req req.CreateMonitorRequest, userId uint) error
	GetResults(monitorId, userId uint, limit int) (*resp.MonitorResultsResponse, error)
}

type monitorService struct {
	monitorRepo     repo.IMonitorRepository
	userRepo        repo.IUserRepository
	checkResultRepo repo.ICheckResultRepository
}

func (ms *monitorService) Create(req req.CreateMonitorRequest, userId uint) error {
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

func (ms *monitorService) GetResults(monitorId, userId uint, limit int) (*resp.MonitorResultsResponse, error) {
	if _, err := ms.monitorRepo.GetByIdAndUserId(monitorId, userId); err != nil {
		return nil, exception.NotFound(404, "Monitor not found")
	}

	if limit <= 0 || limit > 200 {
		limit = 50
	}

	rows, err := ms.checkResultRepo.GetByMonitorId(monitorId, limit)

	if err != nil {
		return nil, err
	}

	items := make([]resp.CheckResultResponse, 0, len(rows))
	var upCount int
	var totalLatency int64

	for _, r := range rows {
		if r.IsUp {
			upCount++
		}

		totalLatency += int64(r.ResponseTimeMs)

		items = append(items, resp.CheckResultResponse{
			ID:             r.ID,
			CheckedAt:      r.CheckedAt,
			ResponseTimeMs: r.ResponseTimeMs,
			StatusCode:     r.StatusCode,
			IsUp:           r.IsUp,
			ErrorMessage:   r.ErrorMessage,
		})
	}

	var uptime float64
	var avgLatency int64

	if len(rows) > 0 {
		uptime = (float64(upCount) / float64(len(rows))) * 100
		avgLatency = totalLatency / int64(len(rows))
	}

	return &resp.MonitorResultsResponse{
		MonitorID:     monitorId,
		TotalChecks:   len(rows),
		UptimePercent: uptime,
		AvgLatencyMs:  avgLatency,
		Results:       items,
	}, nil

}

func NewMonitorService(
	monitorRepo repo.IMonitorRepository,
	userRepo repo.IUserRepository,
	checkResultRepo repo.ICheckResultRepository,
) IMonitorService {
	return &monitorService{
		monitorRepo:     monitorRepo,
		userRepo:        userRepo,
		checkResultRepo: checkResultRepo,
	}
}
