package setting

type Config struct {
	Server     ServerSetting     `mapstructure:"server"`
	Datasource DatasourceSetting `mapstructure:"datasource"`
	Jwt        JwtSetting        `mapstructure:"jwt"`
}

type ServerSetting struct {
	Port        int    `mapstructure:"port"`
	Environment string `mapstructure:"environment"`
	Version     string `mapstructure:"version"`
}

type DatasourceSetting struct {
	Host            string `mapstructure:"host"`
	Port            int    `mapstructure:"port"`
	Username        string `mapstructure:"username"`
	Password        string `mapstructure:"password"`
	Name            string `mapstrcuture:"name"`
	MaxIdleConns    int    `mapstructure:"maxIdleConns"`
	MaxOpenConns    int    `mapstructure:"maxOpenConns"`
	ConnMaxLifeTime int    `maptructure:"connMaxLifeTime"`
}

type JwtSetting struct {
	Secret string `mapstructure:"secret"`
}
