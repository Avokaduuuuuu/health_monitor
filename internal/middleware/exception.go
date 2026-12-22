package middleware

import (
	"errors"
	"fmt"
	"net/http"
	"strings"

	"github.com/Avokaduuuuuu/health_monitor/internal/exception"
	"github.com/Avokaduuuuuu/health_monitor/pkg/response"
	"github.com/gin-gonic/gin"
	"github.com/go-playground/validator/v10"
)

func ExceptionMiddleware() gin.HandlerFunc {
	return func(c *gin.Context) {
		c.Next()

		if len(c.Errors) > 0 {
			err := c.Errors.Last().Err

			var appErr *exception.AppError

			if errors.As(err, &appErr) {
				response.Error(c, appErr.StatusCode, appErr.Message, appErr.Error(), c.FullPath())
				return
			}

			var vErros validator.ValidationErrors
			if errors.As(err, &vErros) {
				errorMessage := formatValidatorErrors(vErros)

				response.Error(c, http.StatusBadRequest, "Bad Request", errorMessage, c.FullPath())
				return
			}

			response.Error(c, http.StatusInternalServerError, "Internal Server Error", "Internal Server Error. Retry please.", c.FullPath())
		}
	}
}

func formatValidatorErrors(vErros validator.ValidationErrors) string {
	var out []string

	for _, fe := range vErros {
		switch fe.Tag() {
		case "required":
			out = append(out, fmt.Sprintf("Field: '%s' is required", fe.Field()))
		case "email":
			out = append(out, fmt.Sprintf("Field: '%s' must be a valid email", fe.Field()))
		case "min":
			out = append(out, fmt.Sprintf("Field: '%s' is too short", fe.Field()))
		case "max":
			out = append(out, fmt.Sprintf("Field: '%s' is too long", fe.Field()))
		default:
			out = append(out, fmt.Sprintf("Field '%s' failed on the '%s' tag", fe.Field(), fe.Tag()))
		}
	}
	return strings.Join(out, ", ")
}
