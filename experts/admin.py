from django.contrib import admin
from .models import Expert, Education, Accreditation, Experience, Language, Publication, Award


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


@admin.register(Experience)
class ExperienceAdmin(admin.ModelAdmin):
    list_display = ['expert', 'title', 'company', 'start_date', 'end_date', 'is_current']
    list_filter = ['is_current', 'start_date']
    search_fields = ['expert__name', 'title', 'company']
    ordering = ['-start_date']


@admin.register(Language)
class LanguageAdmin(admin.ModelAdmin):
    list_display = ['expert', 'name', 'proficiency']
    list_filter = ['proficiency']
    search_fields = ['expert__name', 'name']


@admin.register(Publication)
class PublicationAdmin(admin.ModelAdmin):
    list_display = ['title', 'expert', 'publication', 'year']
    list_filter = ['year']
    search_fields = ['title', 'expert__name', 'publication']
    ordering = ['-year']


@admin.register(Award)
class AwardAdmin(admin.ModelAdmin):
    list_display = ['title', 'expert', 'issuer', 'year']
    list_filter = ['year']
    search_fields = ['title', 'expert__name', 'issuer']
    ordering = ['-year']
