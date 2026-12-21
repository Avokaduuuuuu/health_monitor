package router

import (
	"sync"

	"github.com/Avokaduuuuuu/health_monitor/internal/router/admin"
)

type RouterGroup struct {
	Admin admin.AdminRouter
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
