package global

import (
	"github.com/Avokaduuuuuu/health_monitor/pkg/setting"
	"gorm.io/gorm"
)

var (
	Config setting.Config
	Mdb    *gorm.DB
)
