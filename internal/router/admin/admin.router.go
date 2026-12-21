package admin

import (
	"github.com/Avokaduuuuuu/health_monitor/internal/controller"
	"github.com/gin-gonic/gin"
)

type AdminRouter struct{}

func (ar *AdminRouter) InitAdminRouter(Router *gin.RouterGroup) {
	adminController := controller.NewAdminController()

	v1 := Router.Group("/admin")

	{
		v1.GET("/health", adminController.Health)
	}

}
