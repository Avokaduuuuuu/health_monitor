package initialize

import (
	"github.com/Avokaduuuuuu/health_monitor/global"
	"github.com/gin-gonic/gin"
)

func InitRouter() *gin.Engine {
	r := configGinEngine()

	// mainGroup := r.Group(global.Config.Server.Version)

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
