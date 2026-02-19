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
        db_table = 'projects_project'
    
    def __str__(self):
        return self.title
