package initialize

import (
	"fmt"

	"github.com/Avokaduuuuuu/health_monitor/global"
)

func Run() {
	// 	LoadConfig()
	//
	// 	InitMysql()

	r := InitRouter()
	r.Run(fmt.Sprintf(":%d", global.Config.Server.Port))
}

func InitConfigAndDb() {
	LoadConfig()

	InitMysql()
}
