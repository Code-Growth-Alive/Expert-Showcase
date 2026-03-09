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
from experts import views as expert_views
from jobs import views as job_views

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
    path("cv-generator/download-pdf/", views.download_cv_pdf, name="download_cv_pdf"),
    path("cv-generator/<str:oxid>/download-pdf/", views.download_cv_pdf, name="download_cv_pdf_with_oxid"),
    
    # Job Board
    path("job-board/", views.job_board, name="job_board"),
    
    # Project Management
    path("projects/add/", views.add_project, name="add_project"),
    path("projects/<int:project_id>/delete/", views.delete_project, name="delete_project"),
    
    # CV Component Management
    path("cv/education/add/", expert_views.add_education, name="add_education"),
    path("cv/education/<int:id>/delete/", expert_views.delete_education, name="delete_education"),
    path("cv/experience/add/", expert_views.add_experience, name="add_experience"),
    path("cv/experience/<int:id>/delete/", expert_views.delete_experience, name="delete_experience"),
    path("cv/certification/add/", expert_views.add_certification, name="add_certification"),
    path("cv/certification/<int:id>/delete/", expert_views.delete_certification, name="delete_certification"),
    path("cv/language/add/", expert_views.add_language, name="add_language"),
    path("cv/language/<int:id>/delete/", expert_views.delete_language, name="delete_language"),
    path("cv/publication/add/", expert_views.add_publication, name="add_publication"),
    path("cv/publication/<int:id>/delete/", expert_views.delete_publication, name="delete_publication"),
    path("cv/award/add/", expert_views.add_award, name="add_award"),
    path("cv/award/<int:id>/delete/", expert_views.delete_award, name="delete_award"),
    path("cv/avatar/upload/", expert_views.upload_avatar, name="upload_avatar"),
    
    # Expert Search (Public - no login required)
    path("search/", views.expert_search, name="expert_search"),
    path("experts/", views.expert_search, name="experts_list"),
    
    # Job/Project Management
    path("jobs/create/", job_views.create_job, name="create_job"),
    path("jobs/<int:job_id>/", job_views.job_detail, name="job_detail"),
    path("jobs/<int:job_id>/update/", job_views.update_job, name="update_job"),
    path("jobs/<int:job_id>/apply/", job_views.apply_job, name="apply_job"),
    path("jobs/<int:job_id>/applicants/", job_views.job_applicants, name="job_applicants"),
    path("jobs/<int:job_id>/update-status/", job_views.update_job_status, name="update_job_status"),
    path("jobs/<int:job_id>/delete/", job_views.delete_job, name="delete_job"),
    path("applications/<int:application_id>/update-status/", job_views.update_application_status, name="update_application_status"),
    path("my-jobs/", job_views.my_jobs, name="my_jobs"),
    path("my-applications/", job_views.my_applications, name="my_applications"),
    
    # Company Works
    path("companies/<int:id>/works/", views.company_works, name="company_works"),
]

# Serve static and media files in development
if settings.DEBUG:
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
