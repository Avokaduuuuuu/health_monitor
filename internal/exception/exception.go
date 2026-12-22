package exception

import "net/http"

type AppError struct {
	StatusCode int
	ErrorCode  int
	Message    string
}

func (ae *AppError) Error() string {
	return ae.Message
}

// BadRequest is your centralized 400 error factory
func BadRequest(errorCode int, message string) *AppError {
	return &AppError{
		StatusCode: http.StatusBadRequest,
		ErrorCode:  errorCode,
		Message:    message,
	}
}

// NotFound is your centralized 404 error factory
func NotFound(errorCode int, message string) *AppError {
	return &AppError{
		StatusCode: http.StatusNotFound,
		ErrorCode:  errorCode,
		Message:    message,
	}
}

func Unauthorized(errorCode int, message string) *AppError {
	return &AppError{
		StatusCode: http.StatusUnauthorized,
		ErrorCode:  errorCode,
		Message:    message,
	}
}

func Forbidden(errorCode int, message string) *AppError {
	return &AppError{
		StatusCode: http.StatusForbidden,
		ErrorCode:  errorCode,
		Message:    message,
	}
}
