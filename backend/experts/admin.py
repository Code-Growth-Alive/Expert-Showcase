from django.contrib import admin
from .models import Expert, Education, Accreditation


@admin.register(Expert)
class ExpertAdmin(admin.ModelAdmin):
    list_display = ['name', 'oxid', 'email', 'certification_status', 'created_at']
    list_filter = ['certification_status', 'created_at']
    search_fields = ['name', 'oxid', 'email']
    readonly_fields = ['oxid', 'created_at', 'updated_at', 'profile_views']
    ordering = ['-created_at']


@admin.register(Education)
class EducationAdmin(admin.ModelAdmin):
    list_display = ['expert', 'degree', 'institution', 'year']
    list_filter = ['year']
    search_fields = ['expert__name', 'degree', 'institution']
    ordering = ['-year']


@admin.register(Accreditation)
class AccreditationAdmin(admin.ModelAdmin):
    list_display = ['expert', 'title', 'organization', 'year']
    list_filter = ['year', 'organization']
    search_fields = ['expert__name', 'title', 'organization']
    ordering = ['-year']
