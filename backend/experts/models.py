from django.db import models
from django.conf import settings


class Expert(models.Model):
    CERTIFICATION_STATUS_CHOICES = [
        ('pending', 'Pending'),
        ('certified', 'Certified'),
        ('rejected', 'Rejected'),
    ]
    
    AVAILABILITY_STATUS_CHOICES = [
        ('available', 'Available'),
        ('busy', 'Busy'),
        ('unavailable', 'Unavailable'),
    ]
    
    user = models.OneToOneField(settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name='expert_profile')
    oxid = models.CharField(max_length=20, unique=True)
    name = models.CharField(max_length=255)
    email = models.EmailField()
    title = models.CharField(max_length=255)
    bio = models.TextField(blank=True)
    avatar_url = models.URLField(blank=True)
    skills = models.JSONField(default=list)
    location = models.CharField(max_length=255, blank=True)
    certification_status = models.CharField(max_length=20, choices=CERTIFICATION_STATUS_CHOICES, default='pending')
    availability_status = models.CharField(max_length=20, choices=AVAILABILITY_STATUS_CHOICES, default='available')
    daily_rate = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    years_experience = models.IntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    def __str__(self):
        return f"{self.name} ({self.oxid})"
    
    class Meta:
        ordering = ['-created_at']
