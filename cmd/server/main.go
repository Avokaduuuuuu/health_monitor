package main

import (
	"context"
	"log"
	"time"

	"github.com/Avokaduuuuuu/health_monitor/global"
	"github.com/Avokaduuuuuu/health_monitor/internal/initialize"
	"github.com/Avokaduuuuuu/health_monitor/internal/model"
	"github.com/Avokaduuuuuu/health_monitor/internal/repo"
	"github.com/Avokaduuuuuu/health_monitor/internal/worker"
)

func main() {
	initialize.InitConfigAndDb()

	ctx, cancel := context.WithCancel(context.Background())

	jobs := make(chan model.Monitor, 100)
	monitorRepo := repo.NewMonitorRepository(global.Mdb)
	scheduler := worker.NewScheduler(monitorRepo, 5*time.Second, 50, jobs)

	workerPool := worker.NewWorkerPool(10, jobs, func(ctx context.Context, m model.Monitor) {
		log.Printf("[Handler] would ping %s (%s)", m.URL, m.Method)
	})

	workerPool.Start(ctx)
	go scheduler.Start(ctx)

	defer cancel()
	initialize.Run()
}
