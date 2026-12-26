package response

import (
	"net/http"

	"github.com/gin-gonic/gin"
)

type SuccessResponse struct {
	Code    int         `json:"code"`
	Message string      `json:"message"`
	Data    interface{} `json:"data"`
}

type ErrorResponse struct {
	Code    int    `json:"code"`
	Message string `json:"message"`
	Error   struct {
		Detail         string `json:"detail"`
		ResolutionLink string `json:"resolutionLink"`
	} `json:"error"`
}

func Success(c *gin.Context, data interface{}) {
	c.JSON(http.StatusOK, SuccessResponse{
		Code:    200,
		Message: "OK",
		Data:    data,
	})
}

func NoContent(c *gin.Context) {
	c.Status(http.StatusNoContent)
}

func Error(c *gin.Context, httpCode int, message string, detail string, resolution string) {
	c.JSON(httpCode, ErrorResponse{
		Code:    httpCode,
		Message: message,
		Error: struct {
			Detail         string `json:"detail"`
			ResolutionLink string `json:"resolutionLink"`
		}{
			Detail:         detail,
			ResolutionLink: resolution,
		},
	})
}
