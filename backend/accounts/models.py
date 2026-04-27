"""User model for Free Mentors platform."""
from django.contrib.auth.models import AbstractBaseUser, BaseUserManager
from django.db import models
from djongo.models import ObjectIdField


class UserManager(BaseUserManager):
    """Custom user manager supporting email-based authentication."""

    def create_user(self, email, password=None, **extra_fields):
        if not email:
            raise ValueError('Email address is required')
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_superuser(self, email, password=None, **extra_fields):
        extra_fields.setdefault('role', 'ADMIN')
        extra_fields.setdefault('is_staff', True)
        extra_fields.setdefault('is_superuser', True)
        return self.create_user(email, password, **extra_fields)


class User(AbstractBaseUser):
    """Custom user model with role-based access."""

    ROLE_CHOICES = [
        ('USER', 'User'),
        ('MENTOR', 'Mentor'),
        ('ADMIN', 'Admin'),
    ]

    id = ObjectIdField(primary_key=True, db_column='_id')
    firstName = models.CharField(max_length=100)
    lastName = models.CharField(max_length=100)
    email = models.EmailField(unique=True)
    address = models.CharField(max_length=255, blank=True, default='')
    bio = models.TextField(blank=True, default='')
    occupation = models.CharField(max_length=200, blank=True, default='')
    expertise = models.CharField(max_length=500, blank=True, default='')
    role = models.CharField(max_length=10, choices=ROLE_CHOICES, default='USER')
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    is_superuser = models.BooleanField(default=False)
    createdAt = models.DateTimeField(auto_now_add=True)
    updatedAt = models.DateTimeField(auto_now=True)

    objects = UserManager()

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['firstName', 'lastName']

    class Meta:
        db_table = 'users'

    def __str__(self):
        return f"{self.firstName} {self.lastName} ({self.email})"

    def has_perm(self, perm, obj=None):
        return self.is_superuser

    def has_module_perms(self, app_label):
        return self.is_superuser
