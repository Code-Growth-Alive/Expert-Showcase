from django.contrib import admin
from .models import JobPost


@admin.register(JobPost)
class JobPostAdmin(admin.ModelAdmin):
    list_display = ('title', 'company', 'location', 'job_type', 'status', 'posted_by', 'created_at')
    list_filter = ('status', 'job_type', 'created_at')
    search_fields = ('title', 'company', 'location', 'description')
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Job Info', {
            'fields': ('title', 'company', 'location', 'job_type', 'salary_range')
        }),
        ('Details', {
            'fields': ('description', 'requirements', 'skills_required')
        }),
        ('Status & Management', {
            'fields': ('status', 'posted_by', 'deadline')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at')
        }),
    )
