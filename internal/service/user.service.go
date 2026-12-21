package service

import (
	"github.com/Avokaduuuuuu/health_monitor/internal/model/dto/resp"
	"github.com/Avokaduuuuuu/health_monitor/internal/repo"
)

type IUserService interface {
	GetAll() ([]resp.UserResponse, error)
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

func NewUserService(
	userRepo repo.IUserRepository,
) IUserService {
	return &userService{
		userRepo: userRepo,
	}
}
