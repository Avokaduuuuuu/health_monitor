package service

import (
	"errors"
	"fmt"

	"github.com/Avokaduuuuuu/health_monitor/internal/exception"
	"github.com/Avokaduuuuuu/health_monitor/internal/jwt"
	"github.com/Avokaduuuuuu/health_monitor/internal/model"
	"github.com/Avokaduuuuuu/health_monitor/internal/model/dto/req"
	"github.com/Avokaduuuuuu/health_monitor/internal/model/dto/resp"
	"github.com/Avokaduuuuuu/health_monitor/internal/repo"
	"github.com/Avokaduuuuuu/health_monitor/pkg/utils"
	"gorm.io/gorm"
)

type IUserService interface {
	GetAll() ([]resp.UserResponse, error)
	Login(req req.LoginRequest) (*resp.AuthResponse, error)
	Register(req req.RegisterRequest) error
	Info(userId uint) (*resp.UserResponse, error)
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

func (u *userService) Register(req req.RegisterRequest) error {
	ok, err := u.userRepo.IsExist(req.Email)

	if err != nil && !errors.Is(err, gorm.ErrRecordNotFound) {
		return err
	}

	fmt.Println("Pass record not found")

	if ok {
		return exception.BadRequest(404, fmt.Sprintf("Email already registered"))
	}

	fmt.Println("Pass already registerd")

	hashedPassword, err := utils.HashPassword(req.Password)

	if err != nil {
		return err
	}

	newUser := model.User{
		Email:    req.Email,
		Password: hashedPassword,
	}

	u.userRepo.Register(&newUser)

	return nil
}

func (u *userService) Info(userId uint) (*resp.UserResponse, error) {
	user, err := u.userRepo.GetById(userId)

	if err != nil && errors.Is(err, gorm.ErrRecordNotFound) {
		return nil, exception.NotFound(404, "User not found")
	}

	return user.ToResponse(), nil
}

func NewUserService(
	userRepo repo.IUserRepository,
) IUserService {
	return &userService{
		userRepo: userRepo,
	}
}
