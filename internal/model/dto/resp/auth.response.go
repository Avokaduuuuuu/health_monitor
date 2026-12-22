package resp

type AuthResponse struct {
	ID          uint   `json:"id"`
	Email       string `json:"email"`
	AccessToken string `json:"accessToken"`
}
