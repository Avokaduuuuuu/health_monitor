package initialize

import (
	"fmt"

	"github.com/Avokaduuuuuu/health_monitor/global"
	"github.com/spf13/viper"
)

func LoadConfig() {
	viper := viper.New()

	viper.AddConfigPath("./config")
	viper.SetConfigName("local")
	viper.SetConfigType("yaml")

	err := viper.ReadInConfig()

	if err != nil {
		panic(fmt.Errorf("Failed to read configuration %w\n", err))
	}

	if err := viper.Unmarshal(&global.Config); err != nil {
		fmt.Printf("Unable to decode configuration %w\n", err)
	}

	fmt.Printf("Server Port: %d\n", global.Config.Server.Port)
	fmt.Printf("Environment: %s\n", global.Config.Server.Environment)
}
