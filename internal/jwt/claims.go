package jwt

import (
	"time"

	"github.com/Avokaduuuuuu/health_monitor/global"
	"github.com/golang-jwt/jwt/v5"
)

type AppClaims struct {
	ID uint `json:"id"`
	jwt.RegisteredClaims
}

func GenerateToken(userId uint) (string, error) {
	claims := AppClaims{
		userId,
		jwt.RegisteredClaims{
			ExpiresAt: jwt.NewNumericDate(time.Now().Add(24 * time.Hour)),
			IssuedAt:  jwt.NewNumericDate(time.Now()),
		},
	}

	token := jwt.NewWithClaims(jwt.SigningMethodHS256, claims)
	return token.SignedString([]byte(global.Config.Jwt.Secret))
}
