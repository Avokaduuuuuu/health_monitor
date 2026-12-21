package controller

import (
	"fmt"

	"github.com/Avokaduuuuuu/health_monitor/pkg/response"
	"github.com/gin-gonic/gin"
)

type AdminController struct{}

func NewAdminController() *AdminController {
	return &AdminController{}
}

func (ac *AdminController) Health(c *gin.Context) {
	fmt.Println("Health")
	response.Success(c, "Healthy")
}
