package controller

import (
	"github.com/Avokaduuuuuu/health_monitor/internal/model/dto/req"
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

func (uc *UserController) Login(c *gin.Context) {
	var req req.LoginRequest

	if err := c.ShouldBindBodyWithJSON(&req); err != nil {
		c.Error(err)
		return
	}
	authResp, err := uc.userService.Login(req)

	if err != nil {
		c.Error(err)
		return
	}

	response.Success(c, authResp)
}

func (uc *UserController) Register(c *gin.Context) {
	var req req.RegisterRequest

	if err := c.ShouldBindBodyWithJSON(&req); err != nil {
		c.Error(err)
		return
	}

	uc.userService.Register(req)

	response.NoContent(c)
}
