import secrets
from django.db import models
from users.models import User


def generate_oxid():
    """Generate unique OXID like OX-839210"""
    return f"OX-{secrets.randbelow(900000) + 100000}"


class Expert(models.Model):
    """Expert profile with OXID"""
    user = models.OneToOneField(User, on_delete=models.CASCADE, related_name='expert_profile')
    oxid = models.CharField(max_length=20, unique=True, default=generate_oxid, db_index=True)
    name = models.CharField(max_length=200)
    title = models.CharField(max_length=200)
    bio = models.TextField(blank=True)
    email = models.EmailField()
    location = models.CharField(max_length=200, blank=True)
    avatar = models.CharField(max_length=500, blank=True)  # URL or path
    skills = models.JSONField(default=list, blank=True)  # ["Urban Planning", "GIS"]
    
    certification_status = models.CharField(
        max_length=20,
        choices=[
            ('pending', 'Pending'),
            ('certified', 'Certified'),
            ('rejected', 'Rejected')
        ],
        default='pending'
    )
    
    # Additional fields
    profile_views = models.PositiveIntegerField(default=0)
    accreditations = models.JSONField(default=list, blank=True)  # List of certifications
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        db_table = 'experts_expert'
    
    def __str__(self):
        return f"{self.name} ({self.oxid})"
    
    @property
    def projects_count(self):
        return self.projects.count()


class Education(models.Model):
    """Educational background"""
    expert = models.ForeignKey(Expert, on_delete=models.CASCADE, related_name='education')
    degree = models.CharField(max_length=200)
    institution = models.CharField(max_length=200)
    field_of_study = models.CharField(max_length=200, blank=True)
    year = models.CharField(max_length=10)
    description = models.TextField(blank=True)
    
    class Meta:
        db_table = 'experts_education'
        ordering = ['-year']
    
    def __str__(self):
        return f"{self.degree} - {self.institution}"


class Accreditation(models.Model):
    """Professional accreditations and certifications"""
    expert = models.ForeignKey(Expert, on_delete=models.CASCADE, related_name='certifications')
    title = models.CharField(max_length=200)
    organization = models.CharField(max_length=200)
    year = models.CharField(max_length=10)
    credential_id = models.CharField(max_length=100, blank=True)
    credential_url = models.URLField(blank=True)
    
    class Meta:
        db_table = 'experts_accreditation'
        ordering = ['-year']
    
    def __str__(self):
        return f"{self.title} - {self.organization}"
