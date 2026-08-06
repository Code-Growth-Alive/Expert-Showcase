from django.contrib import admin
from .models import JobPost, JobApplication, CompanyWork, JobType


@admin.register(JobType)
class JobTypeAdmin(admin.ModelAdmin):
    list_display = ['name', 'is_active', 'created_at', 'updated_at']
    list_filter = ['is_active', 'created_at']
    search_fields = ['name', 'description']
    ordering = ['name']
    list_editable = ['is_active']


@admin.register(JobPost)
class JobPostAdmin(admin.ModelAdmin):
    list_display = ['title', 'company_name', 'job_type', 'validation_status', 'created_at']
    list_filter = ['job_type', 'validation_status', 'success_probability', 'created_at']
    search_fields = ['title', 'company_name', 'description']
    ordering = ['-created_at']


@admin.register(JobApplication)
class JobApplicationAdmin(admin.ModelAdmin):
    list_display = ['applicant', 'job', 'status', 'created_at']
    list_filter = ['status', 'created_at']
    search_fields = ['applicant__email', 'job__title']
    ordering = ['-created_at']


@admin.register(CompanyWork)
class CompanyWorkAdmin(admin.ModelAdmin):
    list_display = ['title', 'company', 'featured', 'created_at']
    list_filter = ['featured', 'created_at']
    search_fields = ['title', 'description']
    ordering = ['-created_at']
