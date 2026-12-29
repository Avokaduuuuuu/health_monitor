package repo

import (
	"errors"

	"github.com/Avokaduuuuuu/health_monitor/internal/model"
	"gorm.io/gorm"
)

type IUserRepository interface {
	GetAll() ([]model.User, error)
	GetByEmail(email string) (*model.User, error)
	GetById(id uint) (*model.User, error)
	IsExist(email string) (bool, error)
	Register(user *model.User)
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

func (u *userRepository) GetById(id uint) (*model.User, error) {
	user := model.User{}

	if err := u.db.Preload("Monitors").First(&user, "id = ?", id).Error; err != nil {
		return nil, err
	}

	return &user, nil
}

func (u *userRepository) GetByEmail(email string) (*model.User, error) {
	user := model.User{}

	if err := u.db.First(&user, "email = ?", email).Error; err != nil {
		return nil, err
	}

	return &user, nil
}

func (u *userRepository) IsExist(email string) (bool, error) {
	var user model.User

	err := u.db.Select("id").First(&user, "email = ?", email).Error

	if err != nil {
		if errors.Is(err, gorm.ErrRecordNotFound) {
			return false, nil
		}

		return false, err
	}

	return true, nil
}

func (u *userRepository) Register(user *model.User) {
	u.db.Create(&user)
}

func NewUserRepository(db *gorm.DB) IUserRepository {
	return &userRepository{
		db: db,
	}
}
