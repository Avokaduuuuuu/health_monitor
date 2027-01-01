package initialize

import (
	"context"
	"fmt"
	"log"
	"time"

	"github.com/Avokaduuuuuu/health_monitor/global"
	"github.com/Avokaduuuuuu/health_monitor/internal/model"
	"github.com/Avokaduuuuuu/health_monitor/internal/repo"
	"github.com/Avokaduuuuuu/health_monitor/internal/worker"
)

func Run() {
	LoadConfig()

	InitMysql()

	shuttingDown := InitWorker()
	defer shuttingDown()

	r := InitRouter()
	r.Run(fmt.Sprintf(":%d", global.Config.Server.Port))
}

func InitWorker() func() {
	ctx, cancel := context.WithCancel(context.Background())

	jobs := make(chan model.Monitor, 100)
	monitorRepo := repo.NewMonitorRepository(global.Mdb)
	checkResultRepo := repo.NewCheckResultRepository(global.Mdb)

	scheduler := worker.NewScheduler(monitorRepo, 5*time.Second, 50, jobs)
	checker := worker.NewChecker()

	workerPool := worker.NewWorkerPool(10, jobs, func(ctx context.Context, m model.Monitor) {
		result := checker.Check(ctx, m)

		if err := checkResultRepo.Create(&result); err != nil {
			log.Printf("[Logger] failed to save check result for monitor %d: %v", m.ID, err)
		}
		log.Printf("[Result] Monitor=%d StatusCode=%d IsUp=%v", result.MonitorId, result.StatusCode, result.IsUp)
	})

	workerPool.Start(ctx)
	go scheduler.Start(ctx)

	return func() {
		defer workerPool.Wait()
		defer cancel()
	}
}
