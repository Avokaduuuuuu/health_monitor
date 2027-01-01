package controller

import (
	"strconv"

	"github.com/Avokaduuuuuu/health_monitor/internal/model/dto/req"
	"github.com/Avokaduuuuuu/health_monitor/internal/service"
	"github.com/Avokaduuuuuu/health_monitor/pkg/response"
	"github.com/Avokaduuuuuu/health_monitor/pkg/utils"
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

	userId, err := utils.GetUserId(c)

	if err != nil {
		c.Error(err)
		return
	}

	if err := c.ShouldBindBodyWithJSON(&req); err != nil {
		c.Error(err)
		return
	}

	mc.monitorService.Create(req, userId)
}

func (mc *MonitorContorller) GetResults(c *gin.Context) {
	userId, err := utils.GetUserId(c)

	if err != nil {
		c.Error(err)
		return
	}

	monitorId, err := strconv.ParseUint(c.Param("id"), 10, 64)

	if err != nil {
		c.Error(err)
		return
	}

	limit, _ := strconv.Atoi(c.DefaultQuery("limit", "50"))

	results, err := mc.monitorService.GetResults(uint(monitorId), userId, limit)

	if err != nil {
		c.Error(err)
		return
	}

	response.Success(c, results)
}
