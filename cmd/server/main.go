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

	defer cancel()

	jobs := make(chan model.Monitor, 100)
	monitorRepo := repo.NewMonitorRepository(global.Mdb)
	scheduler := worker.NewScheduler(monitorRepo, 5*time.Second, 50, jobs)

	go scheduler.Start(ctx)

	go func() {
		for m := range jobs {
			log.Printf("[test consumer] picked up monitor id=%d url=%s", m.ID, m.URL)
		}
	}()

	initialize.Run()
}
