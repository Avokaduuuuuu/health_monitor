package controller

import (
	"github.com/Avokaduuuuuu/health_monitor/internal/service"
	"github.com/Avokaduuuuuu/health_monitor/pkg/response"
	"github.com/gin-gonic/gin"
)

type UserController struct {
	userService service.IUserService
}

func NewUserController(
	userService service.IUserService,
) *UserController {
	return &UserController{
		userService: userService,
	}
}

func (uc *UserController) GetAll(c *gin.Context) {
	users, err := uc.userService.GetAll()

	if err != nil {
		c.Error(err)
		return
	}

	response.Success(c, users)
}
