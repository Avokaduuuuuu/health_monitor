package initialize

import (
	"fmt"
	"time"

	"github.com/Avokaduuuuuu/health_monitor/global"
	"gorm.io/driver/mysql"
	"gorm.io/gorm"
)

func InitMysql() {
	m := global.Config.Datasource

	dsn := "%s:%s@tcp(%s:%v)/%s?charset=utf8mb4&parseTime=True&loc=Local"

	var s = fmt.Sprintf(dsn,
		m.Username,
		m.Password,
		m.Host,
		m.Port,
		m.Name,
	)

	db, err := gorm.Open(mysql.Open(s), &gorm.Config{})
	checkErorrPanic(err, "Failed to initialized datasource")
	global.Mdb = db

	setPool()
	fmt.Println("Initialize Datasource successfully with database name ", m.Name)
}

func setPool() {
	sqlDb, err := global.Mdb.DB()

	// Check if failed to get the underlying sql.DB from GORM
	checkErorrPanic(err, "Failed to set connection pool for Mysql")

	sqlDb.SetMaxIdleConns(global.Config.Datasource.MaxIdleConns)
	sqlDb.SetMaxOpenConns(global.Config.Datasource.MaxOpenConns)
	sqlDb.SetConnMaxLifetime(time.Duration(global.Config.Datasource.ConnMaxLifeTime))
}

func checkErorrPanic(err error, errString string) {
	if err != nil {
		panic(fmt.Sprintf("%s: %v", errString, err))
	}
}
