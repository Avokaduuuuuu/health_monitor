package router

import (
	"sync"

	"github.com/Avokaduuuuuu/health_monitor/internal/router/admin"
	"github.com/Avokaduuuuuu/health_monitor/internal/router/monitor"
	"github.com/Avokaduuuuuu/health_monitor/internal/router/user"
)

type RouterGroup struct {
	Admin   admin.AdminRouter
	User    user.UserRouter
	Monitor monitor.MonitorRouter
}

var (
	routerGroupInstance *RouterGroup

	once sync.Once
)

func GetRouterGroup() *RouterGroup {
	once.Do(func() {
		routerGroupInstance = &RouterGroup{}
	})

	return routerGroupInstance
}
