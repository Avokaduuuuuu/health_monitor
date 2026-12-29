package user

import (
	"github.com/Avokaduuuuuu/health_monitor/global"
	"github.com/Avokaduuuuuu/health_monitor/internal/controller"
	"github.com/Avokaduuuuuu/health_monitor/internal/middleware"
	"github.com/Avokaduuuuuu/health_monitor/internal/repo"
	"github.com/Avokaduuuuuu/health_monitor/internal/service"
	"github.com/gin-gonic/gin"
)

type UserRouter struct{}

func (ur *UserRouter) InitUserRouter(Router *gin.RouterGroup) {
	userRepo := repo.NewUserRepository(global.Mdb)
	userService := service.NewUserService(userRepo)
	userController := controller.NewUserController(userService)

	v1 := Router.Group("/users")

	{
		v1.POST("/login", userController.Login)
		v1.POST("/register", userController.Register)

		protected := v1.Group("/")
		protected.Use(middleware.AuthMiddleware())
		{
			protected.GET("/", userController.GetAll)
			protected.GET("/me", userController.Info)
		}

	}
}
