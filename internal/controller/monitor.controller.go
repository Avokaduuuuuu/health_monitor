package controller

import (
	"strconv"

	"github.com/Avokaduuuuuu/health_monitor/internal/exception"
	"github.com/Avokaduuuuuu/health_monitor/internal/model/dto/req"
	"github.com/Avokaduuuuuu/health_monitor/internal/service"
	"github.com/gin-gonic/gin"
)

type MonitorContorller struct {
	monitorService service.IMonitorService
}

func NewMonitorController(
	monitorService service.IMonitorService,
) *MonitorContorller {
	return &MonitorContorller{
		monitorService: monitorService,
	}
}

func (mc *MonitorContorller) Create(c *gin.Context) {
	var req req.CreateMonitorRequest

	userIdStr := c.Param("id")

	userId, err := strconv.ParseUint(userIdStr, 10, 64)

	if err != nil {
		c.Error(exception.BadRequest(400, "Invalid user id"))
	}

	if err := c.ShouldBindBodyWithJSON(&req); err != nil {
		c.Error(err)
		return
	}

	mc.monitorService.Create(req, userId)
}
