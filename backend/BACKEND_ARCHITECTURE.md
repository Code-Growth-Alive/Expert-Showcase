# Expert-Showcase Backend Architecture

## Overview
Django backend for Expert-Showcase (Urban Track AI) - A platform for tracking and certifying urban development professionals and projects in Africa.

## Core Concept
- Digital certification for urban development experts
- OXID (unique identifier) for each professional
- Project portfolio showcase
- Job board for opportunities
- CV generation

## Technology Stack

### Framework
- **Django 5.1.5** - Web framework
- **Django REST Framework 3.15.2** - RESTful API
- **SQLite** - Database (simple, no PostgreSQL setup needed initially)

### Essential Libraries
- **djangorestframework-simplejwt** - JWT authentication
- **Pillow** - Image uploads (avatars, project images)
- **django-cors-headers** - Frontend communication
- **drf-spectacular** - API documentation
- **python-decouple** - Environment configuration

## Simplified Project Structure

```
backend/
├── config/                      # Django project config
│   ├── __init__.py
│   ├── settings.py             # Single settings file
│   ├── urls.py                 # Main URL routing
│   ├── wsgi.py
│   └── asgi.py
│
├── users/                       # User & Authentication app
│   ├── models.py               # User model
│   ├── serializers.py          # User, Login, Register serializers
│   ├── views.py                # Auth endpoints
│   ├── urls.py
│   └── admin.py
│
├── experts/                     # Expert profiles app
│   ├── models.py               # Expert, Education models
│   ├── serializers.py
│   ├── views.py                # Profile CRUD, avatar upload, CV generation
│   ├── urls.py
│   └── admin.py
│
├── projects/                    # Portfolio projects app
│   ├── models.py               # Project model
│   ├── serializers.py
│   ├── views.py                # Project CRUD, image upload
│   ├── urls.py
│   └── admin.py
│
├── jobs/                        # Job board app
│   ├── models.py               # JobPost, JobApplication models
│   ├── serializers.py
│   ├── views.py                # Job posting and applications
│   ├── urls.py
│   └── admin.py
│
├── media/                       # Uploaded files
│   ├── avatars/
│   └── projects/
│
├── manage.py
├── requirements.txt
├── .env
└── db.sqlite3                   # Database file
```

## Core Models

### Users App

```python
# apps/users/models.py

class User(AbstractUser):
    """Custom user model"""
    email = models.EmailField(unique=True)
    user_type = models.CharField(max_length=20, choices=[
        ('expert', 'Expert'),
        ('client', 'Client'),
        ('both', 'Both')
    ])
    phone_number = PhoneNumberField(blank=True)
    is_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']
```

### Profiles App

```python
# apps/profiles/models.py

class Profile(models.Model):
    """Expert profile"""
    user = models.OneToOneField(User, on_delete=models.CASCADE)
    bio = models.TextField(max_length=2000)
    title = models.CharField(max_length=200)
    avatar = models.ImageField(upload_to='avatars/')
    cover_image = models.ImageField(upload_to='covers/', blank=True)
    location = models.CharField(max_length=200)
    hourly_rate = models.DecimalField(max_digits=10, decimal_places=2, null=True)
    years_experience = models.PositiveIntegerField(default=0)
    availability = models.CharField(max_length=50)
    website = models.URLField(blank=True)
    linkedin = models.URLField(blank=True)
    github = models.URLField(blank=True)
    views_count = models.PositiveIntegerField(default=0)
    is_featured = models.BooleanField(default=False)
    
    # Average rating computed from reviews
    average_rating = models.DecimalField(max_digits=3, decimal_places=2, default=0)
    reviews_count = models.PositiveIntegerField(default=0)

class Skill(models.Model):
    """Skills for experts"""
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE, related_name='skills')
    name = models.CharField(max_length=100)
    proficiency = models.CharField(max_length=20, choices=[
        ('beginner', 'Beginner'),
        ('intermediate', 'Intermediate'),
        ('expert', 'Expert')
    ])
    years = models.PositiveIntegerField(default=0)

class Experience(models.Model):
    """Work experience"""
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE, related_name='experiences')
    company = models.CharField(max_length=200)
    position = models.CharField(max_length=200)
    description = models.TextField()
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    is_current = models.BooleanField(default=False)

class Education(models.Model):
    """Educational background"""
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE, related_name='education')
   Data Models (Based on Frontend Requirements)

### User Model (users/models.py)

```python
from django.contrib.auth.models import AbstractUser
from django.db import models

class User(AbstractUser):
    """Custom user model"""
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
    
    def __str__(self):
        return self.email
```

### Expert Profile (experts/models.py)

```python
import secrets
from django.db import models
from users.models import User

def generate_oxid():
    """Generate unique OXID like OX-839210"""
    return f"OX-{secrets.randbelow(900000) + 100000}"

class Expert(models.Model):
    """Expert profile with OXID"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='expert_profile')
    oxid = models.CharField(max_length=20, unique=True, default=generate_oxid)
    name = models.CharField(max_length=200)
    title = models.CharField(max_length=200)
    bio = models.TextField()
    email = models.EmailField()
    location = models.CharField(max_length=200)
    avatar = models.ImageField(upload_to='avatars/', blank=True)
    skills = models.JSONField(default=list)  # ["Urban Planning", "GIS"]
    
    certification_status = models.CharField(
        max_length=20,
        choices=[
            ('pending', 'Pending'),
            ('certified', 'Certified'),
            ('rejected', 'Rejected')
        ],
        default='pending'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.name} ({self.oxid})"

class Education(models.Model):
    """Educational background"""
    expert = models.ForeignKey(Expert, on_delete=models.CASCADE, related_name='education')
    degree = models.CharField(max_length=200)
    institution = models.CharField(max_length=200)
    year = models.CharField(max_length=10)
    
    def __str__(self):
        return f"{self.degree} - {self.institution}"
```

### Project Model (projects/models.py)

```python
from django.db import models
from experts.models import Expert

class Project(models.Model):
    """Portfolio project"""
    expert = models.ForeignKey(Expert, on_delete=models.CASCADE, related_name='projects')
    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=100)
    date = models.CharField(max_length=50)  # "2018-2020" format
    skills = models.JSONField(default=list)  # ["GIS", "Community Engagement"]
    image_url = models.ImageField(upload_to='projects/', blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return self.title
```

### Job Board Models (jobs/models.py)

```python
from django.db import models
from users.models import User

class JobPost(models.Model):
    """Job/opportunity posting"""
    posted_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='posted_jobs')
    title = models.CharField(max_length=200)
    description = models.TextField()
    job_type = models.CharField(
        max_length=20,
        choices=[
            ('opportunity', 'Opportunity'),
            ('proposal', 'Proposal'),
            ('consulting', 'Consulting')
        ]
    )
    required_skills = models.JSONField(default=list, blank=True)
    location = models.CharField(max_length=200)
    budget_min = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    budget_max = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    duration = mo(Matching Frontend)

### Authentication
```
POST   /api/auth/register/         # Register {name, email, title, password, user_role}
POST   /api/auth/login/            # Login {email, password} -> returns JWT
POST   /api/auth/refresh/          # Refresh JWT token
GET    /api/auth/me/               # Get current user info
POST   /api/auth/logout/           # Logout
```

### Experts (Profiles)
```
GET    /api/experts/               # List all experts (public, with search)
GET    /api/experts/{oxid}/        # Get expert by OXID (public)
POST   /api/experts/               # Create expert profile (authenticated)
PATCH  /api/experts/{oxid}/        # Update expert profile (own only)
DELETE /api/experts/{oxid}/        # Delete expert profile

POST   /api/experts/avatar/        # Upload avatar (multipart/form-data)
GET    /api/experts/{oxid}/cv/     # Generate and download CV (PDF)
```

### Projects
```
GET    /api/projects/              # List all projects (public)
GET    /api/projects/{id}/         # Get project detail  
POST   /api/projects/              # Create project (authenticated)
PATCH  /api/projects/{id}/         # Update project (owner only)
DELETE /api/projects/{id}/         # Delete project (owner only)
```

### Jobs
```
GET    /api/jobs/                  # List all jobs
GET    /api/jobs/{id}/             # Get job detail
POST   /api/jobs/                  # Post a job (authenticated)
PATCH  /api/jobs/{id}/             # Update job (owner only)
DELETE /api/jobs/{id}/             # Delete job (owner only)

POST   /api/jobs/{id}/apply/       # Apply to a job
GET    /api/jobs/{id}/applications/# Get applications for a job (owner only)
GET    /api/applications/me/       # Get my applications
```

### Search
```
GET    /api/search/?q=query        # Search experts (name, title, skills, OXID)
BASE_DIR = Path(__file__).resolve().parent.parent.parent

# Security
SECRET_KEY = config('SECRET_KEY')
DEBUG = config('DEBUG', default=False, cast=bool)
ALLOWED_HOSTS = config('ALLOWED_HOSTS', default='').split(',')

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    
    # Third party
    'rest_framework',
    'rest_framework_simplejwt',
    'corsheaders',
    'django_filters',
    'drf_spectacular',
    'debug_toolbar',
    
    # Real-time & tasks (add later)
    # 'channels',
    # 'celery',
    # 'django_celery_beat',
    
    # Local apps
    'apps.users',
    'apps.profiles',
    'apps.projects',
    'apps.reviews',
    'apps.messaging',
# Database
DATABASES = {
    'default': {
        'ENGINE': 'django.db.backends.sqlite3',
        'NAME': BASE_DIR / 'db.sqlite3',
    }
    # For production PostgreSQL:
    # 'ENGINE': 'django.db.backends.postgresql',
    # 'NAME': config('DB_NAME'),
    # 'USER': config('DB_USER'),
    # 'PASSWORD': config('DB_PASSWORD'),
    # 'HOST': config('DB_HOST', default='localhost'),
    # 'PORT': config('DB_PORT', default='5432'),
}

# REST Framework
REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticatedOrReadOnly',
    ],
    'DEFAULT_PAGINATION_CLASS': 'rest_framework.pagination.PageNumberPagination',
    'PAGE_SIZE': 20,
    'DEFAULT_FILTER_BACKENDS': [
        'django_filters.rest_framework.DjangoFilterBackend',
        'rest_framework.filters.SearchFilter',
        'rest_framework.filters.OrderingFilter',
    ],
    'DEFAULT_SCHEMA_CLASS': 'drf_spectacular.openapi.AutoSchema',
}

# JWT Settings
SIMPLE_JWT = {
    'ACCESS_TOKEN_LIFETIME': timedelta(hours=1),
    'REFRESH_TOKEN_LIFETIME': timedelta(days=7),
    'ROTATE_REFRESH_TOKENS': True,
    'BLACKLIST_AFTER_ROTATION': True,
}

# CORS Settings
CORS_ALLOWED_ORIGINS = config('CORS_ALLOWED_ORIGINS', default='').split(',')
CORS_ALLOW_CREDENTIALS = True
 Core
SECRET_KEY=your-django-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database (SQLite - default for development)
# No config needed for SQLite
# For PostgreSQL production:
# DB_NAME=expert_showcase
# DB_USER=postgres
# DB_PASSWORD=your_password
# DB_HOST=localhost
# DB_PORT=5432

# CORS (Frontend URLs)
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

# Optional: Email (configure later)
# EMAIL_HOST=smtp.gmail.com
# EMAIL_PORT=587
# EMAIL_HOST_USER=your-email@gmail.com
# EMAIL_HOST_PASSWORD=your-app-password

# Optional: Redis (for real-time features)
# REDIS_URL=redis://localhost:6379/0

# Optional: AWS S3 (for production file storage)
# USE_S3=False
# AWS_ACCESS_KEY_ID=
# AWS_SECRET_ACCESS_KEY=
# AWS_STORAGE_BUCKET_NAME= = ['json']
CELERY_TASK_SERIALIZER = 'jsonapi.AutoSchema',
    'DEFAULT_THROTTLE_CLASSES': [
        'rest_framework.throttling.AnonRateThrottle',
        'rest_framework.throttling.UserRateThrottle'
    ],
    'DEFAULT_THROTTLE_RATES': {
        'anon': '100/hour',
        'user': '1000/hour'
    }
}

# Channels
ASGI_APPLICATION = 'config.asgi.application'
CHANNEL_LAYERS = {
    'default': {
        'BACKEND': 'channels_redis.core.RedisChannelLayer',
        'CONFIG': {
            'hosts': [('127.0.0.1', 6379)],
        },
    },
}

# Celery
CELERY_BROKER_URL = 'redis://localhost:6379/0'
CELERY_RESULT_BACKEND = 'redis://localhost:6379/0'
```

### Environment Variables (.env)

```bash
# Django
SECRET_KEY=your-secret-key-here
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1

# Database
DATABASE_URL=postgresql://user:password@localhost:5432/expert_showcase
DB_NAME=expert_showcase
DB_USER=postgres
DB_PASSWORD=your_password
DB_HOST=localhost
DB_PORT=5432

# Redis
REDIS_URL=redis://localhost:6379/0

# Email
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USE_TLS=True
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password

# JWT
JWT_ACCESS_TOKEN_LIFETIME=60  # minutes
JWT_REFRESH_TOKEN_LIFETIME=1440  # minutes (1 day)

# CORS
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173

# Storage (AWS S3 for production)
USE_S3=False
AWS_ACCESS_KEY_ID=
AWS_SECRET_ACCESS_KEY=
AWS_STORAGE_BUCKET_NAME=
AWS_S3_REGION_NAME=us-east-1

# Sentry (Error tracking)
SENTRY_DSN=

# Rate Limiting
RATELIMIT_ENABLE=True
```

## Quick Start Guide

### 1. Initial Setup

```bash
# Navigate to project
cd /home/destin-biringanine/Projets/Expert-Showcase

# Activate virtual environment (already exists)
source env/bin/activate

# Navigate to backend
cd backend

# Install dependencies
pip install -r requirements.txt
```

### 2. Create Django Project

```bash
# Create main config directory
django-admin startproject config .

# Create apps directory
mkdir -p apps

# Create individual apps
python manage.py startapp users apps/users
python manage.py startapp profiles apps/profiles
python manage.py startapp projects apps/projects
python manage.py startapp reviews apps/reviews
python manage.py startapp messaging apps/messaging
python manage.py startapp notifications apps/notifications
python manage.py startapp search apps/search
python manage.py startapp analytics apps/analytics

# Create core utilities
mkdir core
touch core/__init__.py core/base_models.py core/permissions.py core/pagination.py
```

### 3. Configure Settings

```bash
# Create settings directory
mkdir config/settings
touch config/settings/{__init__.py,base.py,development.py,production.py}

# Create environment file
cat > .env << EOF
SECRET_KEY=$(python -c 'from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())')
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
DATABASE_URL=sqlite:///db.sqlite3
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
EOF
```

### 4. Database Setup

```bash
# Apply migrations
python manage.py makemigrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser --email admin@example.com --username admin
```

### 5. Run Development Server

```bash
# Start Django server
python manage.py runserver

# Access endpoints:
# Admin: http://localhost:8000/admin/
# API: http://localhost:8000/api/
# Docs: http://localhost:8000/api/schema/swagger-ui/
```

### 6. Optional Services (Add Later)

```bash
python manage.py startapp users
python manage.py startapp experts
python manage.py startapp projects
python manage.py startapp jobs

# Create environment file
cat > .env << EOF
SECRET_KEY=$(python -c 'from django.core.management.utils import get_random_secret_key; print(get_random_secret_key())')
DEBUG=True
ALLOWED_HOSTS=localhost,127.0.0.1
        # Save to database
        await self.save_message(message)
        
        # Broadcast to group
        await self.channel_layer.group_send(
            self.room_group_name,
            {
                'type': 'chat_message',
                'message': message
            }
        )
```

### 2. Background Tasks (Celery)

```python
# apps/notifications/tasks.py
from celery import shared_task

@shared_task
def send_notification_email(user_id, notification_type):
    """Send email notification"""
    user = User.objects.get(id=user_id)
    # Send email logic
    return f'Email sent to {user.email}'

@shared_task
def cleanup_old_notifications():
    """Remove old read notifications"""
    thirty_days_ago = timezone.now() - timedelta(days=30)
    Notification.objects.filter(
        is_read=True,
        created_at__lt=thirty_days_ago
    ).delete()
```

### 3. Search & Filtering

```python
# apps/search/views.py
class GlobalSearchView(APIView):
    def get(self, request):
        query = request.query_params.get('q', '')
        
        profiles = Profile.objects.filter(
            Q(title__icontains=query) |
            Q(bio__icontains=query) |
            Q(user__username__icontains=query)
        )[:10]
        
        projects = Project.objects.filter(
            Q(title__icontains=query) |
            Q(description__icontains=query)
        )[:10]
        
        return Response({
            'profiles': ProfileSerializer(profiles, many=True).data,
            'projects': ProjectSerializer(projects, many=True).data
        })
```

### 4. Analytics Tracking

```python
# apps/analytics/models.py
class ProfileView(models.Model):
    """Track profile views"""
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE)
    viewer = models.ForeignKey(User, on_delete=models.SET_NULL, null=True)
    ip_address = models.GenericIPAddressField()
    user_agent = models.TextField()
    created_at = models.DateTimeField(auto_now_add=True)
```

## Security Considerations

1. **Authentication & Authorization**
   - JWT tokens with refresh mechanism
   - Permission classes for each endpoint
   - Rate limiting on sensitive endpoints

2. **Data Protection**
   - Encrypted sensitive fields
   - Input validation and sanitization
   - CORS configuration

## Implementation Checklist

### Phase 1: Setup & Authentication (Week 1)
- [ ] Create Django project structure
- [ ] Configure settings and CORS
- [ ] Create User model with user_role field
- [ ] Implement JWT authentication (login, register, refresh)
- [ ] Set up admin panel
- [ ] Test auth endpoints

### Phase 2: Expert Profiles (Week 1-2)
- [ ] Create Expert model with OXID generation
- [ ] Create Education model
- [ ] Build Expert CRUD API endpoints
- [ ] Implement avatar upload endpoint
- [ ] Add search functionality (name, title, skills, OXID)
- [ ] Test profile creation and updates

### Phase 3: Projects Portfolio (Week 2)
- [ ] Create Project model
- [ ] Build Project CRUD API endpoints
- [ ] Implement project image upload
- [ ] Link projects to experts
- [ ] Test project showcase

### Phase 4: Job Board (Week 2-3)
- [ ] Create JobPost model
- [ ] Create JobApplication model
- [ ] Build job posting endpoints  
- [ ] Implement job application system
- [ ] Add job filtering and search
- [ ] Test job flow

### Phase 5: CV Generation (Week 3)
- [ ] Create CV PDF template
- [ ] Implement CV generation endpoint
- [ ] Include expert data, education, projects
- [ ] Test CV download

### Phase 6: Polish & Deploy (Week 3-4)
- [ ] Add validation and error handling
- [ ] Write unit tests
- [ ] Set up API documentation
- [ ] Deploy backend
- [ ] Connect with frontend

## Testing Strategy

```python
# tests/test_profiles.py
class ProfileTestCase(APITestCase):
    def setUp(self):
        self.user = User.objects.create_user(
            username='testuser',
            email='test@example.com',
            password='testpass123'
        )
        self.client.force_authenticate(user=self.user)
    
    def test_create_profile(self):
        data = {
            'title': 'Senior Developer',
            'bio': 'Experienced developer',
            'location': 'New York'
        }
        response = self.client.post('/api/v1/profiles/', data)
        self.assertEqual(response.status_code, 201)
```

## Deployment Checklist

- [ ] Set `DEBUG=False` in production
- [ ] Configure proper database (PostgreSQL)
- [ ] Set up Redis for Channels & Celery
- [ ] Configure email backend
- [ ] Set up static/media file storage (S3)
- [ ] Configure HTTPS
- [ ] Set up Sentry for error tracking
## Development Workflow

### Creating a New App

```bash
# 1. Create app
python manage.py startapp <appname> apps/<appname>

# 2. Add to INSTALLED_APPS in config/settings/base.py
INSTALLED_APPS = [
    # ...
    'apps.<appname>',
]

# 3. Create models in apps/<appname>/models.py
# 4. Create serializers in apps/<appname>/serializers.py
# 5. Create views in apps/<appname>/views.py
# 6. Create URLs in apps/<appname>/urls.py
# 7. Include URLs in config/urls.py

# 8. Run migrations
python manage.py makemigrations
python manage.py migrate
```

### Running Tests

```bash
# Run all tests
python manage.py test

# Run specific app tests
python manage.py test apps.users

# With pytest
pytest
pytest apps/users/tests/

# With coverage
pytest --cov=apps --cov-report=html
```

### Common Commands

```bash
# Create migrations
python manage.py makemigrations

# Apply migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser

# Run development server
python manage.py runserver

# Django shell
python manage.py shell

# Collect static files
python manage.py collectstatic

# Database shell
python manage.py dbshell
```

## Troubleshooting

### Issue: Import errors after creating apps
**Solution**: Make sure each app directory has `__init__.py` and is listed in INSTALLED_APPS

### Issue: Static files not loading
**Solution**: Run `python manage.py collectstatic` and check STATIC_ROOT setting

### Issue: CORS errors from frontend
**Solution**: Verify CORS_ALLOWED_ORIGINS includes your frontend URL

### Issue: JWT authentication not working
**Solution**: Check Authorization header format: `Bearer <token>`

### Issue: File upload errors
**Solution**: Ensure MEDIA_ROOT and MEDIA_URL are properly configured and directory exists

---

**Project**: Expert-Showcase Backend
**Last Updated**: February 6, 2026
**Django Version**: 5.1.5
**Python Version**: 3.12
**Status**: Ready for developmentendpoints

## Performance Optimization

1. **Database**
   - Add indexes on frequently queried fields
   - Use select_related() and prefetch_related()
   - Implement database query caching

2. **Caching**
   - Redis cache for expensive queries
   - Template fragment caching
   - API response caching

3. **API Optimization**
   - Pagination for list endpoints
   - Field selection (sparse fieldsets)
   - Response compression

4. **Background Processing**
   - Move heavy tasks to Celery
   - Batch operations where possible
   - Implement task queues with priorities

## Monitoring & Logging

```python
# Log configuration in settings
LOGGING = {
    'version': 1,
    'disable_existing_loggers': False,
    'handlers': {
        'file': {
            'level': 'ERROR',
            'class': 'logging.FileHandler',
            'filename': 'logs/django_errors.log',
        },
    },
    'loggers': {
        'django': {
            'handlers': ['file'],
            'level': 'ERROR',
            'propagate': True,
        },
    },
}
```

## API Documentation

Access comprehensive API documentation at:
- **Swagger UI**: http://localhost:8000/api/schema/swagger-ui/
- **ReDoc**: http://localhost:8000/api/schema/redoc/

---

**Project**: Expert-Showcase Backend (Urban Track AI)  
**Frontend**: React + TypeScript + Vite  
**Last Updated**: February 6, 2026  
**Django Version**: 5.1.5  
**Python Version**: 3.12  
**Status**: Ready to implement
