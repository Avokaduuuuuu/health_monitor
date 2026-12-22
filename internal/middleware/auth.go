package middleware

import (
	"strings"

	"github.com/Avokaduuuuuu/health_monitor/global"
	"github.com/Avokaduuuuuu/health_monitor/internal/exception"
	"github.com/Avokaduuuuuu/health_monitor/internal/jwt"
	"github.com/gin-gonic/gin"
	gJwt "github.com/golang-jwt/jwt/v5"
)

func AuthMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		header := c.GetHeader("Authorization")

		if header == "" {
			c.Error(exception.Unauthorized(401, "Header is missing"))
			c.Abort()
			return
		}

		tokenString := strings.TrimPrefix(header, "Bearer ")

		token, _ := gJwt.ParseWithClaims(tokenString, &jwt.AppClaims{}, func(t *gJwt.Token) (any, error) {
			return []byte(global.Config.Jwt.Secret), nil
		})

		if claims, ok := token.Claims.(*jwt.AppClaims); ok && token.Valid {
			c.Set("user_id", claims.ID)
			c.Next()
		} else {
			c.Error(exception.Unauthorized(401, "Token is invalid or expired"))
			c.Abort()
		}
	}
}
