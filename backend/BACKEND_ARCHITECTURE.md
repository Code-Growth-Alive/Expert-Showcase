# Expert-Showcase Backend Architecture

## Overview
This document describes the complete Django backend structure for the Expert-Showcase platform - a professional networking and showcase platform.

## Technology Stack

### Core Framework
- **Django 5.x** - Main web framework
- **Django REST Framework (DRF)** - API development
- **PostgreSQL** - Primary database

### Key Features & Libraries
- **Authentication**: JWT (simplejwt) + django-allauth
- **Real-time**: Django Channels + Redis
- **Background Tasks**: Celery + django-celery-beat
- **File Storage**: Pillow + django-storages
- **API Documentation**: drf-spectacular
- **History Tracking**: django-simple-history
- **Security**: django-ratelimit, django-encrypted-model-fields

## Project Structure

```
backend/
├── config/                          # Main project configuration
│   ├── __init__.py
│   ├── asgi.py                     # ASGI config for Channels
│   ├── celery.py                   # Celery configuration
│   ├── settings/
│   │   ├── __init__.py
│   │   ├── base.py                 # Base settings
│   │   ├── development.py          # Dev settings
│   │   └── production.py           # Production settings
│   ├── urls.py                     # Root URL configuration
│   └── wsgi.py                     # WSGI config
│
├── apps/                           # Django applications
│   ├── users/                      # User management
│   │   ├── __init__.py
│   │   ├── models.py               # User, Profile models
│   │   ├── serializers.py          # User serializers
│   │   ├── views.py                # User views/viewsets
│   │   ├── urls.py                 # User routes
│   │   ├── permissions.py          # Custom permissions
│   │   ├── signals.py              # User signals
│   │   └── admin.py
│   │
│   ├── profiles/                   # Expert profiles & portfolios
│   │   ├── __init__.py
│   │   ├── models.py               # Profile, Skill, Experience, Education
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── filters.py              # Profile filtering
│   │   └── admin.py
│   │
│   ├── projects/                   # Project showcase
│   │   ├── __init__.py
│   │   ├── models.py               # Project, ProjectMedia, Tag
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   └── admin.py
│   │
│   ├── reviews/                    # Reviews & ratings
│   │   ├── __init__.py
│   │   ├── models.py               # Review, Rating
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   └── admin.py
│   │
│   ├── messaging/                  # Real-time messaging
│   │   ├── __init__.py
│   │   ├── models.py               # Conversation, Message
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── consumers.py            # WebSocket consumers
│   │   ├── routing.py              # WebSocket routing
│   │   └── admin.py
│   │
│   ├── notifications/              # Notification system
│   │   ├── __init__.py
│   │   ├── models.py               # Notification
│   │   ├── serializers.py
│   │   ├── views.py
│   │   ├── urls.py
│   │   ├── tasks.py                # Celery tasks
│   │   └── admin.py
│   │
│   ├── search/                     # Search functionality
│   │   ├── __init__.py
│   │   ├── views.py                # Search endpoints
│   │   ├── urls.py
│   │   └── filters.py              # Advanced filtering
│   │
│   └── analytics/                  # Analytics & tracking
│       ├── __init__.py
│       ├── models.py               # ProfileView, ProjectView
│       ├── serializers.py
│       ├── views.py
│       ├── urls.py
│       └── admin.py
│
├── core/                           # Shared utilities
│   ├── __init__.py
│   ├── base_models.py              # Abstract base models
│   ├── exceptions.py               # Custom exceptions
│   ├── pagination.py               # Custom pagination
│   ├── permissions.py              # Global permissions
│   ├── throttling.py               # Rate limiting
│   ├── utils.py                    # Helper functions
│   └── validators.py               # Custom validators
│
├── media/                          # User uploaded files
│   ├── profiles/
│   ├── projects/
│   └── avatars/
│
├── static/                         # Static files
│   └── admin/
│
├── templates/                      # Email templates
│   └── emails/
│       ├── welcome.html
│       ├── password_reset.html
│       └── notification.html
│
├── tests/                          # Test suite
│   ├── __init__.py
│   ├── test_users.py
│   ├── test_profiles.py
│   ├── test_projects.py
│   └── test_messaging.py
│
├── manage.py                       # Django management script
├── requirements.txt                # Python dependencies
├── pytest.ini                      # Pytest configuration
├── .env.example                    # Environment variables template
└── README.md                       # Setup instructions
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
    institution = models.CharField(max_length=200)
    degree = models.CharField(max_length=200)
    field_of_study = models.CharField(max_length=200)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    description = models.TextField(blank=True)

class Certification(models.Model):
    """Professional certifications"""
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE, related_name='certifications')
    name = models.CharField(max_length=200)
    issuing_organization = models.CharField(max_length=200)
    issue_date = models.DateField()
    expiry_date = models.DateField(null=True, blank=True)
    credential_id = models.CharField(max_length=200, blank=True)
    credential_url = models.URLField(blank=True)
```

### Projects App

```python
# apps/projects/models.py

class Project(models.Model):
    """Portfolio project"""
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE, related_name='projects')
    title = models.CharField(max_length=200)
    description = models.TextField()
    thumbnail = models.ImageField(upload_to='projects/thumbnails/')
    client_name = models.CharField(max_length=200, blank=True)
    project_url = models.URLField(blank=True)
    github_url = models.URLField(blank=True)
    start_date = models.DateField()
    end_date = models.DateField(null=True, blank=True)
    is_featured = models.BooleanField(default=False)
    views_count = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class ProjectMedia(models.Model):
    """Project images/videos"""
    project = models.ForeignKey(Project, on_delete=models.CASCADE, related_name='media')
    file = models.FileField(upload_to='projects/media/')
    media_type = models.CharField(max_length=10, choices=[
        ('image', 'Image'),
        ('video', 'Video')
    ])
    caption = models.CharField(max_length=500, blank=True)
    order = models.PositiveIntegerField(default=0)

class Tag(models.Model):
    """Tags for projects"""
    name = models.CharField(max_length=50, unique=True)
    
class ProjectTag(models.Model):
    """Many-to-many relationship between projects and tags"""
    project = models.ForeignKey(Project, on_delete=models.CASCADE)
    tag = models.ForeignKey(Tag, on_delete=models.CASCADE)
```

### Reviews App

```python
# apps/reviews/models.py

class Review(models.Model):
    """Review for an expert"""
    reviewer = models.ForeignKey(User, on_delete=models.CASCADE, related_name='reviews_given')
    profile = models.ForeignKey(Profile, on_delete=models.CASCADE, related_name='reviews_received')
    rating = models.PositiveIntegerField(validators=[MinValueValidator(1), MaxValueValidator(5)])
    title = models.CharField(max_length=200)
    comment = models.TextField()
    project = models.ForeignKey(Project, on_delete=models.SET_NULL, null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        unique_together = ['reviewer', 'profile']
```

### Messaging App

```python
# apps/messaging/models.py

class Conversation(models.Model):
    """Chat conversation between users"""
    participants = models.ManyToManyField(User, related_name='conversations')
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

class Message(models.Model):
    """Individual message"""
    conversation = models.ForeignKey(Conversation, on_delete=models.CASCADE, related_name='messages')
    sender = models.ForeignKey(User, on_delete=models.CASCADE, related_name='messages_sent')
    content = models.TextField()
    attachment = models.FileField(upload_to='messages/', blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['created_at']
```

### Notifications App

```python
# apps/notifications/models.py

class Notification(models.Model):
    """User notifications"""
    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    notification_type = models.CharField(max_length=50, choices=[
        ('message', 'New Message'),
        ('review', 'New Review'),
        ('profile_view', 'Profile View'),
        ('project_like', 'Project Like'),
        ('follow', 'New Follower')
    ])
    title = models.CharField(max_length=200)
    message = models.TextField()
    link = models.CharField(max_length=500, blank=True)
    is_read = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
```

## API Endpoints Structure

### Authentication & Users
```
POST   /api/v1/auth/register/              # Register new user
POST   /api/v1/auth/login/                 # Login (JWT)
POST   /api/v1/auth/logout/                # Logout
POST   /api/v1/auth/refresh/               # Refresh token
POST   /api/v1/auth/password/reset/        # Request password reset
POST   /api/v1/auth/password/reset/confirm/# Confirm password reset
GET    /api/v1/auth/verify-email/{key}/    # Verify email

GET    /api/v1/users/me/                   # Current user
PATCH  /api/v1/users/me/                   # Update current user
DELETE /api/v1/users/me/                   # Delete account
```

### Profiles
```
GET    /api/v1/profiles/                   # List profiles (with filters)
GET    /api/v1/profiles/{id}/              # Profile detail
POST   /api/v1/profiles/                   # Create profile
PATCH  /api/v1/profiles/{id}/              # Update profile
DELETE /api/v1/profiles/{id}/              # Delete profile

POST   /api/v1/profiles/{id}/skills/       # Add skill
PATCH  /api/v1/profiles/{id}/skills/{sid}/ # Update skill
DELETE /api/v1/profiles/{id}/skills/{sid}/ # Delete skill

POST   /api/v1/profiles/{id}/experiences/  # Add experience
PATCH  /api/v1/profiles/{id}/experiences/{eid}/ # Update
DELETE /api/v1/profiles/{id}/experiences/{eid}/ # Delete

POST   /api/v1/profiles/{id}/education/    # Add education
PATCH  /api/v1/profiles/{id}/education/{eid}/   # Update
DELETE /api/v1/profiles/{id}/education/{eid}/   # Delete

POST   /api/v1/profiles/{id}/certifications/    # Add certification
PATCH  /api/v1/profiles/{id}/certifications/{cid}/ # Update
DELETE /api/v1/profiles/{id}/certifications/{cid}/ # Delete
```

### Projects
```
GET    /api/v1/projects/                   # List projects
GET    /api/v1/projects/{id}/              # Project detail
POST   /api/v1/projects/                   # Create project
PATCH  /api/v1/projects/{id}/              # Update project
DELETE /api/v1/projects/{id}/              # Delete project

POST   /api/v1/projects/{id}/media/        # Add media
DELETE /api/v1/projects/{id}/media/{mid}/  # Delete media
```

### Reviews
```
GET    /api/v1/reviews/                    # List reviews
POST   /api/v1/reviews/                    # Create review
GET    /api/v1/reviews/{id}/               # Review detail
PATCH  /api/v1/reviews/{id}/               # Update review
DELETE /api/v1/reviews/{id}/               # Delete review
GET    /api/v1/profiles/{id}/reviews/      # Profile reviews
```

### Messaging
```
GET    /api/v1/conversations/              # List conversations
POST   /api/v1/conversations/              # Create conversation
GET    /api/v1/conversations/{id}/         # Conversation detail
GET    /api/v1/conversations/{id}/messages/ # Messages
POST   /api/v1/conversations/{id}/messages/ # Send message
PATCH  /api/v1/messages/{id}/read/         # Mark as read

WS     /ws/chat/{conversation_id}/         # WebSocket for real-time
```

### Notifications
```
GET    /api/v1/notifications/              # List notifications
PATCH  /api/v1/notifications/{id}/read/    # Mark as read
PATCH  /api/v1/notifications/read-all/     # Mark all as read
DELETE /api/v1/notifications/{id}/         # Delete notification
```

### Search
```
GET    /api/v1/search/                     # Global search
GET    /api/v1/search/profiles/            # Search profiles
GET    /api/v1/search/projects/            # Search projects
GET    /api/v1/search/suggest/             # Autocomplete suggestions
```

### Analytics
```
GET    /api/v1/analytics/profile/          # Profile analytics
GET    /api/v1/analytics/projects/         # Projects analytics
POST   /api/v1/analytics/track-view/       # Track view
```

## Configuration Files

### Settings Structure

```python
# config/settings/base.py

INSTALLED_APPS = [
    'django.contrib.admin',
    'django.contrib.auth',
    'django.contrib.contenttypes',
    'django.contrib.sessions',
    'django.contrib.messages',
    'django.contrib.staticfiles',
    'django.contrib.sites',
    
    # Third party
    'rest_framework',
    'rest_framework_simplejwt',
    'corsheaders',
    'django_filters',
    'channels',
    'celery',
    'django_celery_beat',
    'allauth',
    'allauth.account',
    'allauth.socialaccount',
    'simple_history',
    'drf_spectacular',
    'phonenumber_field',
    
    # Local apps
    'apps.users',
    'apps.profiles',
    'apps.projects',
    'apps.reviews',
    'apps.messaging',
    'apps.notifications',
    'apps.search',
    'apps.analytics',
    'core',
]

REST_FRAMEWORK = {
    'DEFAULT_AUTHENTICATION_CLASSES': [
        'rest_framework_simplejwt.authentication.JWTAuthentication',
    ],
    'DEFAULT_PERMISSION_CLASSES': [
        'rest_framework.permissions.IsAuthenticated',
    ],
    'DEFAULT_PAGINATION_CLASS': 'core.pagination.CustomPagination',
    'PAGE_SIZE': 20,
    'DEFAULT_FILTER_BACKENDS': [
        'django_filters.rest_framework.DjangoFilterBackend',
        'rest_framework.filters.SearchFilter',
        'rest_framework.filters.OrderingFilter',
    ],
    'DEFAULT_SCHEMA_CLASS': 'drf_spectacular.openapi.AutoSchema',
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

## Setup Instructions

### 1. Create Virtual Environment

```bash
cd backend
python3 -m venv env
source env/bin/activate  # On Windows: env\Scripts\activate
```

### 2. Install Dependencies

```bash
pip install -r requirements.txt
```

### 3. Environment Configuration

```bash
cp .env.example .env
# Edit .env with your configuration
```

### 4. Database Setup

```bash
# Create PostgreSQL database
createdb expert_showcase

# Run migrations
python manage.py makemigrations
python manage.py migrate
```

### 5. Create Superuser

```bash
python manage.py createsuperuser
```

### 6. Start Redis (for Channels & Celery)

```bash
redis-server
```

### 7. Start Celery Worker

```bash
celery -A config worker -l info
```

### 8. Start Celery Beat (for scheduled tasks)

```bash
celery -A config beat -l info
```

### 9. Run Development Server

```bash
python manage.py runserver
```

### 10. Access API Documentation

```
http://localhost:8000/api/schema/swagger-ui/
http://localhost:8000/api/schema/redoc/
```

## Key Features Implementation

### 1. Real-time Messaging (Channels)

```python
# apps/messaging/consumers.py
from channels.generic.websocket import AsyncJsonWebsocketConsumer

class ChatConsumer(AsyncJsonWebsocketConsumer):
    async def connect(self):
        self.conversation_id = self.scope['url_route']['kwargs']['conversation_id']
        self.room_group_name = f'chat_{self.conversation_id}'
        
        await self.channel_layer.group_add(
            self.room_group_name,
            self.channel_name
        )
        await self.accept()
    
    async def receive_json(self, content):
        message = content['message']
        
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
   - CSRF protection

3. **File Uploads**
   - File type validation
   - File size limits
   - Virus scanning (optional)
   - Secure storage

4. **API Security**
   - Throttling/rate limiting
   - Request validation
   - Error handling (don't expose sensitive info)
   - HTTPS in production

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
- [ ] Configure scheduled tasks (Celery Beat)
- [ ] Set up database backups
- [ ] Configure logging
- [ ] Set up monitoring (e.g., New Relic, DataDog)
- [ ] Load test critical endpoints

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
- **Swagger UI**: `/api/schema/swagger-ui/`
- **ReDoc**: `/api/schema/redoc/`
- **OpenAPI Schema**: `/api/schema/`

---

**Last Updated**: February 6, 2026
**Django Version**: 5.x
**Python Version**: 3.12+
