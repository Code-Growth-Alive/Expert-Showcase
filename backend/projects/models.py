from django.db import models
from experts.models import Expert


class Project(models.Model):
    """Portfolio project"""
    expert = models.ForeignKey(Expert, on_delete=models.CASCADE, related_name='projects')
    title = models.CharField(max_length=200)
    description = models.TextField()
    category = models.CharField(max_length=100)
    date = models.CharField(max_length=50)  # "2018-2020" format or "2022-01-15"
    skills = models.JSONField(default=list, blank=True)  # ["GIS", "Community Engagement"]
    image_url = models.CharField(max_length=500, blank=True)  # URL or path
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return self.title


class JobPost(models.Model):
    """Job/opportunity posting"""
    posted_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='posted_jobs')
    company_name = models.CharField(max_length=200)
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
    budget_min = models.CharField(max_length=50, blank=True)
    budget_max = models.CharField(max_length=50, blank=True)
    duration = models.CharField(max_length=100, blank=True)
    
    success_probability = models.CharField(
        max_length=20,
        choices=[
            ('low', 'Low'),
            ('medium', 'Medium'),
            ('high', 'High')
        ],
        blank=True
    )
    
    validation_status = models.CharField(
        max_length=20,
        choices=[
            ('pending', 'Pending'),
            ('validated', 'Validated'),
            ('rejected', 'Rejected')
        ],
        default='pending'
    )
    
    applicants_count = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return self.title


class CompanyWork(models.Model):
    """Company portfolio work"""
    company = models.ForeignKey(User, on_delete=models.CASCADE, related_name='works')
    title = models.CharField(max_length=200)
    description = models.TextField()
    preview_url = models.CharField(max_length=500, blank=True)
    image_url = models.CharField(max_length=500, blank=True)
    tags = models.JSONField(default=list, blank=True)
    featured = models.BooleanField(default=False)
    link = models.CharField(max_length=500, blank=True)
    
    created_at = models.DateTimeField(auto_now_add=True)
    
    class Meta:
        ordering = ['-created_at']
    
    def __str__(self):
        return self.title
