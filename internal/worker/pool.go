package worker

import (
	"context"
	"log"
	"sync"

	"github.com/Avokaduuuuuu/health_monitor/internal/model"
)

type WorkerPool struct {
	numWorker int
	jobs      <-chan model.Monitor
	handler   func(ctx context.Context, m model.Monitor)
	wg        sync.WaitGroup
}

func NewWorkerPool(
	numWorker int,
	jobs <-chan model.Monitor,
	handler func(ctx context.Context, m model.Monitor),
) *WorkerPool {
	return &WorkerPool{
		numWorker: numWorker,
		jobs:      jobs,
		handler:   handler,
	}
}

func (p *WorkerPool) Start(ctx context.Context) {
	for i := 1; i < p.numWorker; i++ {
		p.wg.Add(1)
		go p.runWorker(ctx, i)
	}
}

func (p *WorkerPool) runWorker(ctx context.Context, id int) {
	defer p.wg.Done()
	for {
		select {
		case <-ctx.Done():
			log.Printf("[Worker %d] shutting down", id)
			return
		case m, ok := <-p.jobs:
			if !ok {
				log.Printf("[Worker %d] jobs channel closed, exiting", id)
				return
			}
			log.Printf("[Worker %d] cheking monitor id=%d url=%s", id, m.ID, m.URL)
			p.handler(ctx, m)
		}
	}
}

func (p *WorkerPool) Wait() {
	p.wg.Wait()
}
