package initialize

import (
	"github.com/Avokaduuuuuu/health_monitor/global"
	"github.com/Avokaduuuuuu/health_monitor/internal/middleware"
	"github.com/Avokaduuuuuu/health_monitor/internal/router"
	"github.com/gin-gonic/gin"
)

func InitRouter() *gin.Engine {
	r := configGinEngine()

	initMiddleware(r)
	mainGroup := r.Group(global.Config.Server.Version)

	initAdminRouter(mainGroup)
	initUserRouter(mainGroup)
	initMonitorRouter(mainGroup)

	return r
}

func configGinEngine() *gin.Engine {
	if global.Config.Server.Environment == "dev" {
		gin.SetMode(gin.DebugMode)
		gin.ForceConsoleColor()
		return gin.Default()
	} else {
		gin.SetMode(gin.ReleaseMode)
		return gin.New()
	}
}

func initMiddleware(r *gin.Engine) {
	r.Use(middleware.ExceptionMiddleware())
}

func initAdminRouter(mainGroup *gin.RouterGroup) {
	adminRouterGroup := router.GetRouterGroup().Admin
	{
		adminRouterGroup.InitAdminRouter(mainGroup)
	}
}

func initUserRouter(mainGroup *gin.RouterGroup) {
	userRouter := router.GetRouterGroup().User

	userRouter.InitUserRouter(mainGroup)
}

func initMonitorRouter(mainGroup *gin.RouterGroup) {
	monitorRouter := router.GetRouterGroup().Monitor

	monitorRouter.InitMonitorRouter(mainGroup)
}
