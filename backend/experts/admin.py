from django.contrib import admin
from .models import Expert


@admin.register(Expert)
class ExpertAdmin(admin.ModelAdmin):
    list_display = ('oxid', 'name', 'email', 'title', 'certification_status', 'availability_status', 'created_at')
    list_filter = ('certification_status', 'availability_status', 'created_at')
    search_fields = ('oxid', 'name', 'email', 'title', 'skills')
    readonly_fields = ('created_at', 'updated_at')
    
    fieldsets = (
        ('Basic Info', {
            'fields': ('user', 'oxid', 'name', 'email', 'title', 'avatar_url')
        }),
        ('Professional Details', {
            'fields': ('bio', 'skills', 'location', 'daily_rate', 'years_experience')
        }),
        ('Status', {
            'fields': ('certification_status', 'availability_status')
        }),
        ('Timestamps', {
            'fields': ('created_at', 'updated_at')
        }),
    )
