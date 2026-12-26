package model

import (
	"time"

	"github.com/Avokaduuuuuu/health_monitor/internal/model/dto/resp"
)

type User struct {
	ID        uint   `gorm:"primaryKey"`
	Email     string `gorm:"column:email;size:255;not null;uniqueIndex"`
	Password  string `gorm:"column:password_hash;size:255;not null"`
	CreatedAt time.Time
	UpdatedAt time.Time

	Monitors []Monitor `gorm:"foreignKey:UserId"`
}

func (u *User) TableName() string {
	return "users"
}

func (u *User) ToResponse() *resp.UserResponse {
	return &resp.UserResponse{
		ID:        u.ID,
		Email:     u.Email,
		Password:  u.Password,
		CreatedAt: u.CreatedAt,
		UpdatedAt: u.UpdatedAt,
	}
}
