package setting

type Config struct {
	Server ServerSetting `mapstructure:"server"`
}

type ServerSetting struct {
	Port        int    `mapstructure:"port"`
	Environment string `mapstructure:"environment"`
	Version     string `mapstructure:"version"`
}
