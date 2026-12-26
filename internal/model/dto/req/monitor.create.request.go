package req

type CreateMonitorRequest struct {
	Name            string `json:"name" binding:"required"`
	URL             string `json:"url" binding:"required"`
	Method          string `json:"method" binding:"required"`
	IntervalSeconds uint   `json:"intervalSec" binding:"required"`
	TimeoutSeconds  uint   `json:"timeoutSec" binding:"required"`
}
