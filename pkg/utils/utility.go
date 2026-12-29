package utils

import (
	"github.com/Avokaduuuuuu/health_monitor/internal/exception"
	"github.com/gin-gonic/gin"
	"golang.org/x/crypto/bcrypt"
)

const USER_ID_KEY = "user_id"

func HashPassword(password string) (string, error) {
	bytes, err := bcrypt.GenerateFromPassword([]byte(password), bcrypt.DefaultCost)

	return string(bytes), err
}

func CompareHashPassword(password, hash string) bool {
	err := bcrypt.CompareHashAndPassword([]byte(hash), []byte(password))

	return err == nil
}

func GetUserId(c *gin.Context) (uint, error) {
	val, exists := c.Get(USER_ID_KEY)

	if !exists {
		return 0, exception.Unauthorized(401, "user_id not found in context")
	}

	userID, ok := val.(uint)

	if !ok {
		return 0, exception.Unauthorized(401, "invalid user_id type in context")
	}

	return userID, nil
}
