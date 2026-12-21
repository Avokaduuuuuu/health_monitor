package repo

import (
	"github.com/Avokaduuuuuu/health_monitor/internal/model"
	"gorm.io/gorm"
)

type IUserRepository interface {
	GetAll() ([]model.User, error)
}

type userRepository struct {
	db *gorm.DB
}

func (u *userRepository) GetAll() ([]model.User, error) {
	users := []model.User{}

	if err := u.db.Find(&users).Error; err != nil {
		return nil, err
	}

	return users, nil
}

func NewUserRepository(db *gorm.DB) IUserRepository {
	return &userRepository{
		db: db,
	}
}
