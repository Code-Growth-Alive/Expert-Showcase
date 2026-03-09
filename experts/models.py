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
    phone = models.CharField(max_length=50, blank=True)
    location = models.CharField(max_length=200, blank=True)
    website = models.URLField(blank=True)
    linkedin = models.URLField(blank=True)
    avatar = models.ImageField(upload_to='avatars/', blank=True, null=True)
    avatar_url = models.CharField(max_length=500, blank=True)  # Fallback URL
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
    
    availability_status = models.CharField(
        max_length=20,
        choices=[
            ('available', 'Available'),
            ('busy', 'Busy'),
            ('unavailable', 'Unavailable')
        ],
        default='available'
    )
    
    # Additional fields
    profile_views = models.PositiveIntegerField(default=0)
    hourly_rate = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    daily_rate = models.DecimalField(max_digits=10, decimal_places=2, null=True, blank=True)
    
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
    
    @property
    def avatar_display(self):
        """Return avatar URL or default"""
        if self.avatar:
            return self.avatar.url
        elif self.avatar_url:
            return self.avatar_url
        return f"https://api.dicebear.com/7.x/avataaars/svg?seed={self.name}"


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


class Experience(models.Model):
    """Work experience"""
    expert = models.ForeignKey(Expert, on_delete=models.CASCADE, related_name='experiences')
    title = models.CharField(max_length=200)
    company = models.CharField(max_length=200)
    location = models.CharField(max_length=200, blank=True)
    start_date = models.CharField(max_length=20)
    end_date = models.CharField(max_length=20, blank=True)  # Empty means current
    description = models.TextField(blank=True)
    is_current = models.BooleanField(default=False)
    from_platform = models.BooleanField(default=False, help_text="Added automatically from accepted job application")
    
    class Meta:
        db_table = 'experts_experience'
        ordering = ['-start_date']
    
    def __str__(self):
        return f"{self.title} at {self.company}"


class Language(models.Model):
    """Language proficiency"""
    expert = models.ForeignKey(Expert, on_delete=models.CASCADE, related_name='languages')
    name = models.CharField(max_length=100)
    proficiency = models.CharField(
        max_length=50,
        choices=[
            ('native', 'Native'),
            ('fluent', 'Fluent'),
            ('professional', 'Professional Working'),
            ('intermediate', 'Limited Working'),
            ('basic', 'Elementary')
        ]
    )
    
    class Meta:
        db_table = 'experts_language'
        unique_together = ['expert', 'name']
    
    def __str__(self):
        return f"{self.name} - {self.proficiency}"


class Publication(models.Model):
    """Publications and research papers"""
    expert = models.ForeignKey(Expert, on_delete=models.CASCADE, related_name='publications')
    title = models.CharField(max_length=300)
    authors = models.CharField(max_length=500)
    publication = models.CharField(max_length=200)  # Journal/Conference name
    year = models.CharField(max_length=10)
    url = models.URLField(blank=True)
    doi = models.CharField(max_length=100, blank=True)
    description = models.TextField(blank=True)
    
    class Meta:
        db_table = 'experts_publication'
        ordering = ['-year']
    
    def __str__(self):
        return self.title


class Award(models.Model):
    """Awards and honors"""
    expert = models.ForeignKey(Expert, on_delete=models.CASCADE, related_name='awards')
    title = models.CharField(max_length=200)
    issuer = models.CharField(max_length=200)
    year = models.CharField(max_length=10)
    description = models.TextField(blank=True)
    
    class Meta:
        db_table = 'experts_award'
        ordering = ['-year']
    
    def __str__(self):
        return f"{self.title} - {self.issuer}"
