from django.contrib import admin
from django.contrib.auth.admin import UserAdmin as BaseUserAdmin
from .models import User, Expert, Project, JobPost, CompanyWork


@admin.register(User)
class UserAdmin(BaseUserAdmin):
    list_display = ['email', 'username', 'user_role', 'is_staff', 'date_joined']
    list_filter = ['user_role', 'is_staff', 'is_active']
    search_fields = ['email', 'username']
    ordering = ['-date_joined']
    
    fieldsets = BaseUserAdmin.fieldsets + (
        ('Custom Fields', {'fields': ('user_role',)}),
    )
    
    add_fieldsets = BaseUserAdmin.add_fieldsets + (
        ('Custom Fields', {'fields': ('email', 'user_role')}),
    )


@admin.register(Expert)
class ExpertAdmin(admin.ModelAdmin):
    list_display = ['name', 'oxid', 'email', 'certification_status', 'created_at']
    list_filter = ['certification_status', 'created_at']
    search_fields = ['name', 'oxid', 'email']
    readonly_fields = ['oxid', 'created_at', 'updated_at', 'profile_views']
    ordering = ['-created_at']


@admin.register(Project)
class ProjectAdmin(admin.ModelAdmin):
    list_display = ['title', 'expert', 'category', 'date', 'created_at']
    list_filter = ['category', 'created_at']
    search_fields = ['title', 'description', 'expert__name']
    ordering = ['-created_at']


@admin.register(JobPost)
class JobPostAdmin(admin.ModelAdmin):
    list_display = ['title', 'company_name', 'job_type', 'validation_status', 'created_at']
    list_filter = ['job_type', 'validation_status', 'created_at']
    search_fields = ['title', 'company_name', 'description']
    ordering = ['-created_at']


@admin.register(CompanyWork)
class CompanyWorkAdmin(admin.ModelAdmin):
    list_display = ['title', 'company', 'featured', 'created_at']
    list_filter = ['featured', 'created_at']
    search_fields = ['title', 'description']
    ordering = ['-created_at']
