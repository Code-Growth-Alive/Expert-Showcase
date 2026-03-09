"""
Signals for Jobs app
Handles automatic creation of work experience when job application is accepted
"""
from django.db.models.signals import post_save
from django.dispatch import receiver
from django.utils import timezone
from .models import JobApplication
from experts.models import Expert, Experience


@receiver(post_save, sender=JobApplication)
def create_experience_on_acceptance(sender, instance, created, **kwargs):
    """
    Automatically create an Experience entry when a job application is accepted.
    This adds the platform job to the expert's work experience.
    """
    # Only process if status is 'accepted'
    if instance.status != 'accepted':
        return
    
    # Get the expert profile for the applicant
    try:
        expert = Expert.objects.get(user=instance.applicant)
    except Expert.DoesNotExist:
        # If no expert profile exists, skip
        return
    
    # Check if experience already exists for this job application
    # We use a combination of title, company, and description to identify
    job = instance.job
    existing_experience = Experience.objects.filter(
        expert=expert,
        title=job.title,
        company=job.company_name,
        description__contains=f"Application ID: {instance.id}"
    ).exists()
    
    if existing_experience:
        # Experience already created, skip
        return
    
    # Create the experience entry
    start_date = timezone.now().strftime("%B %Y")  # e.g., "March 2026"
    
    # Build description with job details and application reference
    description_parts = [
        job.description,
        f"\nDuration: {job.duration}" if job.duration else "",
        f"\nLocation: {job.location}",
        f"\n\n[Position obtained through Urban Track AI platform]",
        f"\nApplication ID: {instance.id}"
    ]
    description = "".join(filter(None, description_parts))
    
    # Create the experience
    Experience.objects.create(
        expert=expert,
        title=job.title,
        company=job.company_name,
        location=job.location,
        start_date=start_date,
        end_date="",  # Empty means current position
        description=description,
        is_current=True,
        from_platform=True  # Mark this as coming from the platform
    )
