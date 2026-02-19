"""
URL configuration for config project.

The `urlpatterns` list routes URLs to views. For more information please see:
    https://docs.djangoproject.com/en/5.2/topics/http/urls/
Examples:
Function views
    1. Add an import:  from my_app import views
    2. Add a URL to urlpatterns:  path('', views.home, name='home')
Class-based views
    1. Add an import:  from other_app.views import Home
    2. Add a URL to urlpatterns:  path('', Home.as_view(), name='home')
Including another URLconf
    1. Import the include() function: from django.urls import include, path
    2. Add a URL to urlpatterns:  path('blog/', include('blog.urls'))
"""

from django.contrib import admin
from django.urls import path
from django.conf import settings
from django.conf.urls.static import static
from projects import views

urlpatterns = [
    path("admin/", admin.site.urls),
    
    # Main pages
    path("", views.home, name="home"),
    path("login/", views.login_view, name="login"),
    path("register/", views.register_view, name="register"),
    path("logout/", views.logout_view, name="logout"),
    
    # Dashboard
    path("dashboard/", views.dashboard, name="dashboard"),
    path("expert-dashboard/", views.dashboard, name="expert_dashboard"),
    
    # Expert Profile
    path("expert/<str:oxid>/", views.expert_profile, name="expert_profile"),
    path("expert/<str:oxid>/cv/", views.cv_generator, name="expert_cv"),
    path("expert/<str:oxid>/edit/", views.expert_profile, name="expert_edit"),
    
    # CV Generator
    path("cv-generator/", views.cv_generator, name="cv_generator"),
    
    # Job Board
    path("job-board/", views.job_board, name="job_board"),
    
    # Project Management
    path("projects/add/", views.add_project, name="add_project"),
    path("projects/<int:project_id>/delete/", views.delete_project, name="delete_project"),
    
    # Company Works
    path("companies/<int:id>/works/", views.company_works, name="company_works"),
]

# Serve static and media files in development
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
