package service

import (
	"fmt"

	"github.com/Avokaduuuuuu/health_monitor/internal/exception"
	"github.com/Avokaduuuuuu/health_monitor/internal/jwt"
	"github.com/Avokaduuuuuu/health_monitor/internal/model/dto/req"
	"github.com/Avokaduuuuuu/health_monitor/internal/model/dto/resp"
	"github.com/Avokaduuuuuu/health_monitor/internal/repo"
	"github.com/Avokaduuuuuu/health_monitor/pkg/utils"
)

type IUserService interface {
	GetAll() ([]resp.UserResponse, error)
	Login(req req.LoginRequest) (*resp.AuthResponse, error)
}

type userService struct {
	userRepo repo.IUserRepository
}

func (u *userService) GetAll() ([]resp.UserResponse, error) {
	users, err := u.userRepo.GetAll()

	if err != nil {
		return nil, err
	}

	resp := make([]resp.UserResponse, len(users))

	for i, user := range users {
		resp[i] = *user.ToResponse()
	}

	return resp, nil
}

func (u *userService) Login(req req.LoginRequest) (*resp.AuthResponse, error) {
	user, err := u.userRepo.GetByEmail(req.Email)

	if err != nil {
		return nil, exception.NotFound(404, fmt.Sprintf("User with email: %s not found", req.Email))
	}

	if !utils.CompareHashPassword(req.Password, user.Password) {
		return nil, exception.Unauthorized(401, fmt.Sprintf("Authentication failed"))
	}

	token, err := jwt.GenerateToken(user.ID)

	if err != nil {
		return nil, err
	}

	authResp := resp.AuthResponse{
		ID:          user.ID,
		Email:       user.Email,
		AccessToken: token,
	}

	return &authResp, nil
}

func NewUserService(
	userRepo repo.IUserRepository,
) IUserService {
	return &userService{
		userRepo: userRepo,
	}
}
