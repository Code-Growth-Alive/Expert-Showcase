from django.db import models
from users.models import User


class JobType(models.Model):
    """Types of opportunities/jobs that can be created by admins"""
    name = models.CharField(max_length=100, unique=True)
    description = models.TextField(blank=True)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['name']
        db_table = 'jobs_jobtype'
    
    def __str__(self):
        return self.name


class JobPost(models.Model):
    """Opportunity posting"""
    posted_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name='posted_jobs')
    company_name = models.CharField(max_length=200)
    title = models.CharField(max_length=200)
    description = models.TextField()
    job_type = models.ForeignKey(
        JobType, 
        on_delete=models.PROTECT, 
        related_name='opportunities',
        help_text='Type of opportunity'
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
    
    status = models.CharField(
        max_length=20,
        choices=[
            ('open', 'Open'),
            ('in_progress', 'In Progress'),
            ('closed', 'Closed')
        ],
        default='open'
    )
    
    applicants_count = models.PositiveIntegerField(default=0)
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        db_table = 'jobs_jobpost'
    
    def __str__(self):
        return self.title
    
    def update_applicants_count(self):
        """Update the applicants_count field based on actual applications"""
        self.applicants_count = self.applications.count()
        self.save(update_fields=['applicants_count'])


class JobApplication(models.Model):
    """Job application from experts"""
    job = models.ForeignKey(JobPost, on_delete=models.CASCADE, related_name='applications')
    applicant = models.ForeignKey(User, on_delete=models.CASCADE, related_name='job_applications')
    cover_letter = models.TextField(blank=True)
    status = models.CharField(
        max_length=20,
        choices=[
            ('pending', 'Pending'),
            ('reviewed', 'Reviewed'),
            ('accepted', 'Accepted'),
            ('rejected', 'Rejected'),
            ('validated', 'Validated')
        ],
        default='pending'
    )
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        db_table = 'jobs_jobapplication'
        unique_together = ['job', 'applicant']
    
    def __str__(self):
        return f"{self.applicant.email} -> {self.job.title}"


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
        db_table = 'jobs_companywork'
    
    def __str__(self):
        return self.title
