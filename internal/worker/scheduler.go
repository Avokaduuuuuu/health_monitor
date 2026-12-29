package worker

import (
	"context"
	"log"
	"time"

	"github.com/Avokaduuuuuu/health_monitor/internal/model"
	"github.com/Avokaduuuuuu/health_monitor/internal/repo"
)

type Scheduler struct {
	monitorRepo repo.IMonitorRepository
	interval    time.Duration
	batchSize   int
	jobs        chan<- model.Monitor
}

func NewScheduler(
	monitorRepo repo.IMonitorRepository,
	interval time.Duration,
	batchSize int,
	jobs chan<- model.Monitor,
) *Scheduler {
	return &Scheduler{
		monitorRepo: monitorRepo,
		interval:    interval,
		batchSize:   batchSize,
		jobs:        jobs,
	}
}

func (s *Scheduler) Start(ctx context.Context) {
	ticker := time.NewTicker(s.interval)

	defer ticker.Stop()

	log.Printf("[Scheduler] started (tick every %s)", s.interval)

	s.poll(ctx)

	for {
		select {
		case <-ctx.Done():
			log.Println("[Scheduler] shutting down")
			return
		case <-ticker.C:
			s.poll(ctx)
		}
	}
}

func (s *Scheduler) poll(ctx context.Context) {
	now := time.Now()
	monitors, err := s.monitorRepo.GetDueMonitors(now, s.batchSize)

	if err != nil {
		log.Printf("[Scheduler] failed to fetch due monitors: %v", err)
		return
	}

	for _, m := range monitors {
		nextCheck := now.Add(time.Duration(m.IntervalSeconds) * time.Second)

		if err := s.monitorRepo.UpdateNextCheck(m.ID, nextCheck); err != nil {
			log.Printf("[Scheduler] failed to reschedule monitor: %v", err)
			continue
		}

		select {
		case s.jobs <- m:
		case <-ctx.Done():
			return
		}
	}
}
