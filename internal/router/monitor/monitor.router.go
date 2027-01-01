package monitor

import (
	"github.com/Avokaduuuuuu/health_monitor/global"
	"github.com/Avokaduuuuuu/health_monitor/internal/controller"
	"github.com/Avokaduuuuuu/health_monitor/internal/middleware"
	"github.com/Avokaduuuuuu/health_monitor/internal/repo"
	"github.com/Avokaduuuuuu/health_monitor/internal/service"
	"github.com/gin-gonic/gin"
)

type MonitorRouter struct{}

func (mr *MonitorRouter) InitMonitorRouter(Router *gin.RouterGroup) {
	monitorRepo := repo.NewMonitorRepository(global.Mdb)
	userRepo := repo.NewUserRepository(global.Mdb)
	checkResultRepo := repo.NewCheckResultRepository(global.Mdb)

	monitorService := service.NewMonitorService(monitorRepo, userRepo, checkResultRepo)
	monitorController := controller.NewMonitorController(monitorService)

	v1 := Router.Group("/monitors")

	{
		protected := v1.Group("/")
		protected.Use(middleware.AuthMiddleware())

		{
			protected.POST("/", monitorController.Create)
			protected.GET("/:id/results", monitorController.GetResults)
		}
	}
}
