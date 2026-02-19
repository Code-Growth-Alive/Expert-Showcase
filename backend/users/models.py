from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    """Custom user model with role support"""
    email = models.EmailField(unique=True)
    user_role = models.CharField(
        max_length=20,
        choices=[
            ('expert', 'Expert'),
            ('company', 'Company'),
            ('donor', 'Donor')
        ],
        default='expert'
    )
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']
    
    class Meta:
        db_table = 'users_user'
    
    def __str__(self):
        return self.email
