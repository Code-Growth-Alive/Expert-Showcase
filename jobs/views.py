from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from django.http import JsonResponse
from django.views.decorators.http import require_http_methods
from django.db.models import Count
from jobs.models import JobPost, JobApplication, JobType
from experts.matching import suggest_experts_for_job


def create_job(request):
    """
    Create a new job/project posting (requires login).
    Only registered users can create projects.
    """
    user = request.session.get('user')
    if not user:
        messages.warning(request, 'Please register/login to create a project posting.')
        return redirect('register')
    
    if request.method == 'POST':
        try:
            # Get form data
            title = request.POST.get('title', '').strip()
            description = request.POST.get('description', '').strip()
            company_name = request.POST.get('company_name', '').strip()
            job_type_id = request.POST.get('job_type')
            location = request.POST.get('location', '').strip()
            duration = request.POST.get('duration', '').strip()
            budget_min = request.POST.get('budget_min', '').strip()
            budget_max = request.POST.get('budget_max', '').strip()
            skills_input = request.POST.get('required_skills', '').strip()
            
            # Validate required fields
            if not title or not description or not job_type_id:
                messages.error(request, 'Title, description, and job type are required.')
                return redirect('create_job')
            
            # Get JobType instance
            try:
                job_type = JobType.objects.get(id=job_type_id, is_active=True)
            except JobType.DoesNotExist:
                messages.error(request, 'Invalid job type selected.')
                return redirect('create_job')
            
            # Parse skills (comma-separated)
            required_skills = [s.strip() for s in skills_input.split(',') if s.strip()]
            
            # Get the actual User object
            from users.models import User
            user_obj = User.objects.get(email=user.get('email'))
            
            # Create job post
            job = JobPost.objects.create(
                posted_by=user_obj,
                title=title,
                description=description,
                company_name=company_name or user.get('name', 'Anonymous'),
                job_type=job_type,
                location=location,
                duration=duration,
                budget_min=budget_min,
                budget_max=budget_max,
                required_skills=required_skills,
                status='open',
                validation_status='pending'
            )
            
            messages.success(request, f'Project "{title}" created successfully!')
            return redirect('job_detail', job_id=job.id)
            
        except User.DoesNotExist:
            messages.error(request, 'User not found. Please login again.')
            return redirect('login')
        except Exception as e:
            messages.error(request, f'Error creating project: {str(e)}')
            return redirect('create_job')
    
    # GET request - show form
    job_types = JobType.objects.filter(is_active=True).order_by('name')
    return render(request, 'create_job.html', {'job_types': job_types})


def job_detail(request, job_id):
    """
    View job/project details and suggested experts.
    Public view (no login required to view).
    """
    job = get_object_or_404(JobPost, id=job_id)
    
    # Get suggested experts based on required skills
    suggested_experts = []
    if job.required_skills:
        suggested_experts = suggest_experts_for_job(
            required_skills=job.required_skills,
            limit=15,
            min_score=0.2  # Show experts with at least 20% match
        )
    
    # Check if current user is the owner
    user = request.session.get('user')
    is_owner = False
    if user:
        is_owner = (user.get('email') == job.posted_by.email)
    
    return render(request, 'job_detail.html', {
        'job': job,
        'suggested_experts': suggested_experts,
        'is_owner': is_owner,
    })


def my_jobs(request):
    """
    View user's created job postings (requires login).
    """
    user = request.session.get('user')
    if not user:
        messages.warning(request, 'Please login to view your projects.')
        return redirect('login')
    
    try:
        from users.models import User
        user_obj = User.objects.get(email=user.get('email'))
        
        # Get all jobs posted by this user with applicant counts
        jobs = JobPost.objects.filter(posted_by=user_obj).annotate(
            real_applicants_count=Count('applications')
        ).order_by('-created_at')
        
        return render(request, 'my_jobs.html', {
            'jobs': jobs,
        })
        
    except User.DoesNotExist:
        messages.error(request, 'User not found.')
        return redirect('login')


def job_applicants(request, job_id):
    """
    View applicants for a specific job (job owner only).
    """
    user = request.session.get('user')
    if not user:
        messages.warning(request, 'Please login to view applicants.')
        return redirect('login')
    
    try:
        from users.models import User
        from experts.models import Expert
        
        user_obj = User.objects.get(email=user.get('email'))
        job = get_object_or_404(JobPost, id=job_id, posted_by=user_obj)
        
        # Get all applications for this job with related data
        applications = JobApplication.objects.filter(
            job=job
        ).select_related('applicant').order_by('-created_at')
        
        # Get expert profiles for applicants
        applicants_data = []
        for app in applications:
            try:
                expert = Expert.objects.get(user=app.applicant)
                applicants_data.append({
                    'application': app,
                    'expert': expert,
                })
            except Expert.DoesNotExist:
                applicants_data.append({
                    'application': app,
                    'expert': None,
                })
        
        return render(request, 'job_applicants.html', {
            'job': job,
            'applicants_data': applicants_data,
            'total_applicants': applications.count(),
        })
        
    except User.DoesNotExist:
        messages.error(request, 'User not found.')
        return redirect('login')
    except JobPost.DoesNotExist:
        messages.error(request, 'Job not found or you do not have permission to view applicants.')
        return redirect('my_jobs')


@require_http_methods(["POST"])
def update_job_status(request, job_id):
    """
    Update job status (requires ownership).
    """
    user = request.session.get('user')
    if not user:
        return JsonResponse({'success': False, 'error': 'Not authenticated'}, status=401)
    
    try:
        from users.models import User
        user_obj = User.objects.get(email=user.get('email'))
        job = get_object_or_404(JobPost, id=job_id, posted_by=user_obj)
        
        new_status = request.POST.get('status')
        if new_status in ['open', 'in_progress', 'closed']:
            job.status = new_status
            job.save()
            
            return JsonResponse({
                'success': True,
                'message': f'Job status updated to {new_status}'
            })
        else:
            return JsonResponse({
                'success': False,
                'error': 'Invalid status'
            }, status=400)
            
    except User.DoesNotExist:
        return JsonResponse({'success': False, 'error': 'User not found'}, status=404)
    except Exception as e:
        return JsonResponse({'success': False, 'error': str(e)}, status=500)


@require_http_methods(["POST"])
def delete_job(request, job_id):
    """
    Delete a job posting (requires ownership).
    """
    user = request.session.get('user')
    if not user:
        messages.warning(request, 'Please login first.')
        return redirect('login')
    
    try:
        from users.models import User
        user_obj = User.objects.get(email=user.get('email'))
        job = get_object_or_404(JobPost, id=job_id, posted_by=user_obj)
        
        job_title = job.title
        job.delete()
        
        messages.success(request, f'Project "{job_title}" deleted successfully.')
        return redirect('my_jobs')
        
    except User.DoesNotExist:
        messages.error(request, 'User not found.')
        return redirect('login')


def update_job(request, job_id):
    """
    Update/edit a job posting (requires ownership).
    """
    user = request.session.get('user')
    if not user:
        messages.warning(request, 'Please login to edit this job.')
        return redirect('login')
    
    try:
        from users.models import User
        user_obj = User.objects.get(email=user.get('email'))
        job = get_object_or_404(JobPost, id=job_id, posted_by=user_obj)
        
        if request.method == 'POST':
            # Get form data
            title = request.POST.get('title', '').strip()
            description = request.POST.get('description', '').strip()
            company_name = request.POST.get('company_name', '').strip()
            job_type_id = request.POST.get('job_type')
            location = request.POST.get('location', '').strip()
            duration = request.POST.get('duration', '').strip()
            budget_min = request.POST.get('budget_min', '').strip()
            budget_max = request.POST.get('budget_max', '').strip()
            skills_input = request.POST.get('required_skills', '').strip()
            status = request.POST.get('status', 'open')
            
            # Validate required fields
            if not title or not description or not job_type_id:
                messages.error(request, 'Title, description, and job type are required.')
                job_types = JobType.objects.filter(is_active=True).order_by('name')
                return render(request, 'update_job.html', {'job': job, 'job_types': job_types})
            
            # Get JobType instance
            try:
                job_type = JobType.objects.get(id=job_type_id, is_active=True)
            except JobType.DoesNotExist:
                messages.error(request, 'Invalid job type selected.')
                job_types = JobType.objects.filter(is_active=True).order_by('name')
                return render(request, 'update_job.html', {'job': job, 'job_types': job_types})
            
            # Parse skills (comma-separated)
            required_skills = [s.strip() for s in skills_input.split(',') if s.strip()]
            
            # Update job fields
            job.title = title
            job.description = description
            job.company_name = company_name or user.get('name', 'Anonymous')
            job.job_type = job_type
            job.location = location
            job.duration = duration
            job.budget_min = budget_min
            job.budget_max = budget_max
            job.required_skills = required_skills
            job.status = status
            job.save()
            
            messages.success(request, f'Job "{title}" updated successfully!')
            return redirect('job_detail', job_id=job.id)
        
        # GET request - show form
        # Convert skills list to comma-separated string for the form
        skills_string = ', '.join(job.required_skills) if job.required_skills else ''
        job_types = JobType.objects.filter(is_active=True).order_by('name')
        
        return render(request, 'update_job.html', {
            'job': job,
            'skills_string': skills_string,
            'job_types': job_types,
        })
        
    except User.DoesNotExist:
        messages.error(request, 'User not found.')
        return redirect('login')


@require_http_methods(["POST"])
def apply_job(request, job_id):
    """
    Apply for a job/opportunity (experts only).
    """
    user = request.session.get('user')
    if not user:
        messages.warning(request, 'Please login to apply for opportunities.')
        return redirect('login')
    
    # Check if user is an expert
    if user.get('user_role') != 'expert':
        messages.error(request, 'Only experts can apply for opportunities.')
        return redirect('job_board')
    
    try:
        from users.models import User
        user_obj = User.objects.get(email=user.get('email'))
        
        # Get job - check if it exists first
        try:
            job = JobPost.objects.get(id=job_id)
        except JobPost.DoesNotExist:
            messages.error(request, 'Job opportunity not found.')
            return redirect('job_board')
        
        # Check if job is still open for applications
        if job.status != 'open':
            messages.warning(
                request, 
                'This opportunity is no longer accepting applications. '
                'The position has been filled or closed.'
            )
            return redirect('job_detail', job_id=job_id)
        
        # Check if already applied
        if JobApplication.objects.filter(job=job, applicant=user_obj).exists():
            messages.info(request, 'You have already applied for this opportunity.')
            return redirect('job_board')
        
        # Get cover letter if provided
        cover_letter = request.POST.get('cover_letter', '')
        
        # Create application
        application = JobApplication.objects.create(
            job=job,
            applicant=user_obj,
            cover_letter=cover_letter,
            status='pending'
        )
        
        # Update applicants count on the job
        job.update_applicants_count()
        
        messages.success(request, f'Application submitted successfully for "{job.title}"!')
        return redirect('job_board')
        
    except User.DoesNotExist:
        messages.error(request, 'User not found. Please login again.')
        return redirect('login')
    except Exception as e:
        messages.error(request, f'Error submitting application: {str(e)}')
        return redirect('job_board')


def my_applications(request):
    """
    View expert's job applications (experts only).
    """
    user = request.session.get('user')
    if not user:
        messages.warning(request, 'Please login to view your applications.')
        return redirect('login')
    
    # Check if user is an expert
    if user.get('user_role') != 'expert':
        messages.error(request, 'Only experts can view applications.')
        return redirect('job_board')
    
    try:
        from users.models import User
        user_obj = User.objects.get(email=user.get('email'))
        
        # Get all applications by this user
        applications = JobApplication.objects.filter(
            applicant=user_obj
        ).select_related('job', 'job__posted_by').order_by('-created_at')
        
        return render(request, 'my_applications.html', {
            'applications': applications,
        })
        
    except User.DoesNotExist:
        messages.error(request, 'User not found.')
        return redirect('login')


@require_http_methods(["POST"])
def update_application_status(request, application_id):
    """
    Update job application status (accept/reject).
    Only the company that posted the job can update.
    """
    user = request.session.get('user')
    if not user:
        messages.warning(request, 'Please login to perform this action.')
        return redirect('login')
    
    try:
        from users.models import User
        user_obj = User.objects.get(email=user.get('email'))
        
        # Get the application
        application = get_object_or_404(JobApplication, id=application_id)
        
        # Verify the user is the one who posted the job
        if application.job.posted_by != user_obj:
            messages.error(request, 'You do not have permission to update this application.')
            return redirect('job_board')
        
        # Get the new status from POST data
        new_status = request.POST.get('status')
        
        if new_status not in ['pending', 'reviewed', 'accepted', 'rejected', 'validated']:
            messages.error(request, 'Invalid status.')
            return redirect('job_applicants', job_id=application.job.id)
        
        # Validation status can only be set if application is already accepted
        if new_status == 'validated' and application.status != 'accepted':
            messages.error(request, 'Application must be accepted before it can be validated.')
            return redirect('job_applicants', job_id=application.job.id)
        
        # Update status
        old_status = application.status
        application.status = new_status
        application.save()
        
        # Handle validation: close job and reject other applications
        if new_status == 'validated':
            job = application.job
            
            # Set job status to in_progress (position filled)
            job.status = 'in_progress'
            job.save()
            
            # Reject all other pending/reviewed applications for this job
            other_applications = JobApplication.objects.filter(
                job=job
            ).exclude(
                id=application.id
            ).exclude(
                status__in=['rejected', 'validated']
            )
            
            rejected_count = other_applications.count()
            other_applications.update(status='rejected')
            
            # Ensure the expert's experience is marked as current
            try:
                from experts.models import Expert, Experience
                expert = Expert.objects.get(user=application.applicant)
                
                # Find the experience created for this job application
                experience = Experience.objects.filter(
                    expert=expert,
                    title=job.title,
                    company=job.company_name,
                    description__contains=f"Application ID: {application.id}"
                ).first()
                
                if experience:
                    experience.is_current = True
                    experience.end_date = ""  # Current position
                    experience.save()
            except (Expert.DoesNotExist, Experience.DoesNotExist):
                pass  # Experience will be handled by signal
        
        # Provide feedback
        applicant_email = application.applicant.email
        if new_status == 'accepted':
            messages.success(
                request, 
                f'Application from {applicant_email} has been accepted. '
                'The expert can now contact you to coordinate. '
                'Please validate the application after coordination.'
            )
        elif new_status == 'validated':
            messages.success(
                request,
                f'Application from {applicant_email} has been validated. '
                'The position is now active in their work experience. '
                f'The job has been closed and {rejected_count} other application(s) have been rejected.'
            )
        elif new_status == 'rejected':
            messages.info(request, f'Application from {applicant_email} has been rejected.')
        elif new_status == 'reviewed':
            messages.info(request, f'Application from {applicant_email} marked as reviewed.')
        else:
            messages.info(request, f'Application status updated to {new_status}.')
        
        return redirect('job_applicants', job_id=application.job.id)
        
    except User.DoesNotExist:
        messages.error(request, 'User not found.')
        return redirect('login')

