from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import authenticate, login as auth_login, logout as auth_logout
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.utils import timezone
from django.http import HttpResponse
from django.template.loader import render_to_string
from django.db.models import Q
from datetime import datetime
from weasyprint import HTML, CSS
from weasyprint.text.fonts import FontConfiguration
import tempfile

# Import models from correct apps
from users.models import User
from experts.models import Expert
from projects.models import Project
from jobs.models import JobPost


# Sample data (replace with actual database queries)
SAMPLE_EXPERTS = [
    {
        'id': 1,
        'oxid': 'OX-839210',
        'name': 'Elena Rodriguez',
        'title': 'Senior Urban Planner',
        'bio': 'Experienced urban planner with 15+ years in sustainable city development across Africa. Specialized in participatory planning and community-driven design.',
        'avatar': 'https://api.dicebear.com/7.x/avataaars/svg?seed=Elena',
        'skills': ['Urban Planning', 'GIS Mapping', 'Community Engagement', 'Policy Analysis', 'Sustainable Development'],
        'location': 'Nairobi, Kenya',
        'email': 'elena@example.com',
        'projects_count': 12,
        'created_at': '2020-03-15',
        'user_role': 'expert',
        'certification_status': 'certified',
    },
    {
        'id': 2,
        'oxid': 'OX-742891',
        'name': 'Marcus Okonkwo',
        'title': 'Infrastructure Engineer',
        'bio': 'Civil engineer focused on resilient infrastructure and smart city technologies. Led major bridge and transit projects in West Africa.',
        'avatar': 'https://api.dicebear.com/7.x/avataaars/svg?seed=Marcus',
        'skills': ['Civil Engineering', 'Infrastructure Design', 'Project Management', 'BIM', 'Smart Cities'],
        'location': 'Lagos, Nigeria',
        'email': 'marcus@example.com',
        'projects_count': 8,
        'created_at': '2019-07-20',
        'user_role': 'expert',
        'certification_status': 'certified',
    },
    {
        'id': 3,
        'oxid': 'OX-561203',
        'name': 'Amara Diallo',
        'title': 'Housing & Settlement Specialist',
        'bio': 'Expert in affordable housing and informal settlement upgrading. Advocate for inclusive urban development and community-led initiatives.',
        'avatar': 'https://api.dicebear.com/7.x/avataaars/svg?seed=Amara',
        'skills': ['Housing Policy', 'Settlement Upgrading', 'Social Impact', 'Community Development', 'Urban Design'],
        'location': 'Dakar, Senegal',
        'email': 'amara@example.com',
        'projects_count': 15,
        'created_at': '2018-11-05',
        'user_role': 'expert',
        'certification_status': 'certified',
    },
]

SAMPLE_PROJECTS = {
    'OX-839210': [
        {
            'id': 1,
            'title': 'Kibera Settlement Upgrading',
            'description': 'Led comprehensive upgrading of informal settlements with community participation, improving infrastructure and housing quality.',
            'category': 'Urban Planning',
            'date': '2022-2023',
            'skills': ['Community Engagement', 'GIS Mapping', 'Urban Design'],
            'imageUrl': 'https://images.unsplash.com/photo-1590337129924-6f0db5ebe5ca?w=600',
        },
        {
            'id': 2,
            'title': 'Green Transit Corridors',
            'description': 'Designed sustainable transit-oriented development corridors integrating green spaces and pedestrian infrastructure.',
            'category': 'Transportation',
            'date': '2021',
            'skills': ['Urban Planning', 'Sustainable Development', 'GIS'],
            'imageUrl': 'https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600',
        },
    ],
    'OX-742891': [
        {
            'id': 3,
            'title': 'Third Mainland Bridge Rehabilitation',
            'description': 'Structural assessment and rehabilitation design for one of Africas longest bridges, ensuring 50-year lifespan extension.',
            'category': 'Infrastructure',
            'date': '2022',
            'skills': ['Civil Engineering', 'Structural Analysis', 'Project Management'],
            'imageUrl': 'https://images.unsplash.com/photo-1576053139183-835a123c0c37?w=600',
        },
    ],
}


def home(request):
    """Home page with experts listing"""
    search_query = request.GET.get('search', '')
    
    # Get certified experts from database
    experts = Expert.objects.filter(certification_status='certified').order_by('-created_at')
    
    if search_query:
        experts = experts.filter(
            Q(name__icontains=search_query) |
            Q(title__icontains=search_query) |
            Q(oxid__icontains=search_query) |
            Q(bio__icontains=search_query)
        )
    
    return render(request, 'home.html', {
        'experts': experts[:6],  # Show first 6 experts on home page
        'search_query': search_query,
    })


def login_view(request):
    """Login page for all user roles"""
    if request.method == 'POST':
        email = request.POST.get('email')
        password = request.POST.get('password')
        
        # Try to find user in database
        try:
            user_obj = User.objects.get(email=email)
            
            # Check password (for now, accepting any password in demo mode)
            # In production, use: user = authenticate(request, username=email, password=password)
            
            # Build session data based on user role
            if user_obj.user_role == 'expert':
                # Expert user - fetch Expert profile
                try:
                    expert = Expert.objects.get(user=user_obj)
                    user_data = {
                        'id': user_obj.id,
                        'oxid': expert.oxid,
                        'name': expert.name,
                        'email': expert.email,
                        'title': expert.title,
                        'bio': expert.bio,
                        'avatar': expert.avatar.url if expert.avatar else expert.avatar_url,
                        'skills': expert.skills,
                        'location': expert.location,
                        'projects_count': expert.projects.count(),
                        'created_at': expert.created_at.isoformat(),
                        'user_role': 'expert',
                        'certification_status': expert.certification_status,
                    }
                except Expert.DoesNotExist:
                    messages.error(request, 'Expert profile not found. Please contact admin.')
                    return redirect('login')
            
            elif user_obj.user_role == 'company':
                # Company user - store basic info
                user_data = {
                    'id': user_obj.id,
                    'name': f'{user_obj.first_name} {user_obj.last_name}',
                    'email': user_obj.email,
                    'user_role': 'company',
                    'created_at': user_obj.date_joined.isoformat(),
                }
            
            elif user_obj.user_role == 'admin':
                # Admin user - store basic info
                user_data = {
                    'id': user_obj.id,
                    'name': f'{user_obj.first_name} {user_obj.last_name}',
                    'email': user_obj.email,
                    'user_role': 'admin',
                    'created_at': user_obj.date_joined.isoformat(),
                }
            
            else:
                messages.error(request, 'Invalid user role')
                return redirect('login')
            
            # Store user data in session
            request.session['user'] = user_data
            messages.success(request, f'Welcome back, {user_data["name"]}!')
            return redirect('dashboard')
            
        except User.DoesNotExist:
            messages.error(request, 'Invalid email or password')
    
    return render(request, 'login.html')


def register_view(request):
    """Registration page for all user roles"""
    if request.method == 'POST':
        name = request.POST.get('name')
        email = request.POST.get('email')
        title = request.POST.get('title', 'Professional')
        user_role = request.POST.get('user_role', 'expert')
        
        # Check if user already exists
        if User.objects.filter(email=email).exists():
            messages.error(request, 'Email already registered. Please login instead.')
            return redirect('login')
        
        # Create User account
        try:
            # Split name into first and last name
            name_parts = name.split(' ', 1)
            first_name = name_parts[0]
            last_name = name_parts[1] if len(name_parts) > 1 else ''
            
            # Create User object
            user_obj = User.objects.create(
                username=email,  # Use email as username
                email=email,
                first_name=first_name,
                last_name=last_name,
                user_role=user_role
            )
            user_obj.set_password('defaultpass123')  # Set a default password
            user_obj.save()
            
            # Create role-specific profile and session data
            if user_role == 'expert':
                # Create Expert profile for expert users
                expert = Expert.objects.create(
                    user=user_obj,
                    name=name,
                    email=email,
                    title=title,
                    bio='',
                    avatar_url=f'https://api.dicebear.com/7.x/avataaars/svg?seed={name}',
                    skills=[],
                    location='',
                    certification_status='certified'  # Auto-certify for demo
                )
                
                # Store expert session data
                new_user = {
                    'id': user_obj.id,
                    'oxid': expert.oxid,
                    'name': expert.name,
                    'email': expert.email,
                    'title': expert.title,
                    'bio': expert.bio,
                    'avatar': expert.avatar_url,
                    'skills': expert.skills,
                    'location': expert.location,
                    'projects_count': 0,
                    'created_at': expert.created_at.isoformat(),
                    'user_role': user_role,
                    'certification_status': expert.certification_status,
                }
                messages.success(request, f'Account created! Your OXID is {expert.oxid}')
            
            elif user_role == 'company':
                # Store company session data (no Expert profile needed)
                new_user = {
                    'id': user_obj.id,
                    'name': name,
                    'email': email,
                    'user_role': 'company',
                    'created_at': user_obj.date_joined.isoformat(),
                }
                messages.success(request, f'Company account created for {name}!')
            
            elif user_role == 'admin':
                # Store admin session data (no Expert profile needed)
                new_user = {
                    'id': user_obj.id,
                    'name': name,
                    'email': email,
                    'user_role': 'admin',
                    'created_at': user_obj.date_joined.isoformat(),
                }
                messages.success(request, f'Admin account created for {name}!')
            
            else:
                messages.error(request, 'Invalid user role selected')
                user_obj.delete()
                return redirect('register')
            
            # Store session data and redirect to dashboard
            request.session['user'] = new_user
            return redirect('dashboard')
            
        except Exception as e:
            messages.error(request, f'Error creating account: {str(e)}')
            return redirect('register')
    
    return render(request, 'register.html')


def logout_view(request):
    """Logout"""
    if 'user' in request.session:
        del request.session['user']
    messages.success(request, 'Logged out successfully')
    return redirect('home')


def dashboard(request):
    """Dashboard router"""
    user = request.session.get('user')
    if not user:
        return redirect('login')
    
    from users.models import User
    try:
        user_obj = User.objects.get(email=user.get('email'))
        
        # Check user role and route to appropriate dashboard
        if user.get('user_role') == 'admin':
            # Admin Dashboard Data
            from jobs.models import JobPost, JobApplication
            from django.db.models import Count
            from django.utils import timezone
            from datetime import timedelta
            
            # User Statistics
            total_users = User.objects.count()
            expert_count = User.objects.filter(user_role='expert').count()
            company_count = User.objects.filter(user_role='company').count()
            
            # Job Statistics
            all_jobs_queryset = JobPost.objects.all().order_by('-created_at')
            total_jobs = all_jobs_queryset.count()
            open_jobs = all_jobs_queryset.filter(status='open').count()
            closed_jobs = all_jobs_queryset.filter(status='closed').count()
            
            # Application Statistics
            total_applications = JobApplication.objects.count()
            pending_applications = JobApplication.objects.filter(status='pending').count()
            
            # Active users (last 24 hours) - simplified version
            yesterday = timezone.now() - timedelta(days=1)
            active_today = User.objects.filter(last_login__gte=yesterday).count()
            
            # Recent users (top 20)
            recent_users_queryset = User.objects.all().order_by('-date_joined')[:20]
            recent_users = []
            for u in recent_users_queryset:
                user_data = {
                    'name': f"{u.first_name} {u.last_name}".strip() or u.username,
                    'email': u.email,
                    'user_role': u.user_role,
                    'created_at': u.date_joined,
                    'avatar_url': None,
                    'oxid': None
                }
                # Try to get expert profile for OXID
                if u.user_role == 'expert':
                    try:
                        expert = Expert.objects.get(user=u)
                        user_data['oxid'] = expert.oxid
                        user_data['avatar_url'] = expert.avatar_url
                    except Expert.DoesNotExist:
                        pass
                recent_users.append(user_data)
            
            # All jobs for admin view
            all_jobs = all_jobs_queryset[:30]
            
            # Recent applications with details
            recent_applications_queryset = JobApplication.objects.select_related(
                'applicant', 'job', 'job__posted_by'
            ).order_by('-created_at')[:30]
            
            recent_applications_list = []
            for app in recent_applications_queryset:
                app_data = {
                    'applicant_name': f"{app.applicant.first_name} {app.applicant.last_name}".strip() or app.applicant.email,
                    'applicant_avatar': None,
                    'job_title': app.job.title,
                    'job_id': app.job.id,
                    'company_name': app.job.company_name,
                    'status': app.status,
                    'created_at': app.created_at
                }
                # Try to get expert avatar
                try:
                    expert = Expert.objects.get(user=app.applicant)
                    app_data['applicant_avatar'] = expert.avatar_url
                except Expert.DoesNotExist:
                    pass
                recent_applications_list.append(app_data)
            
            # All experts
            all_experts = Expert.objects.all().order_by('-created_at')[:30]
            
            return render(request, 'dashboard.html', {
                'total_users': total_users,
                'expert_count': expert_count,
                'company_count': company_count,
                'total_jobs': total_jobs,
                'open_jobs': open_jobs,
                'closed_jobs': closed_jobs,
                'total_applications': total_applications,
                'pending_applications': pending_applications,
                'active_today': active_today,
                'recent_users': recent_users,
                'all_jobs': all_jobs,
                'recent_applications_list': recent_applications_list,
                'all_experts': all_experts,
            })
        
        elif user.get('user_role') == 'company':
            # Company Dashboard Data
            from jobs.models import JobPost, JobApplication
            from django.db.models import Count, Q
            
            # Get company's jobs with applicant counts
            jobs = JobPost.objects.filter(posted_by=user_obj).annotate(
                real_applicants_count=Count('applications')
            ).order_by('-created_at')
            
            # Stats
            total_jobs = jobs.count()
            open_jobs = jobs.filter(status='open').count()
            total_applicants = JobApplication.objects.filter(job__posted_by=user_obj).count()
            pending_applications = JobApplication.objects.filter(
                job__posted_by=user_obj, 
                status='pending'
            ).count()
            
            # Recent jobs (top 5)
            recent_jobs = jobs[:5]
            
            # Recent applications (top 10)
            applications = JobApplication.objects.filter(
                job__posted_by=user_obj
            ).select_related('applicant', 'job').order_by('-created_at')[:10]
            
            # Get expert profiles for applicants
            recent_applications = []
            for app in applications:
                try:
                    expert = Expert.objects.get(user=app.applicant)
                    recent_applications.append({
                        'application': app,
                        'expert': expert,
                    })
                except Expert.DoesNotExist:
                    recent_applications.append({
                        'application': app,
                        'expert': None,
                    })
            
            return render(request, 'dashboard.html', {
                'total_jobs': total_jobs,
                'open_jobs': open_jobs,
                'total_applicants': total_applicants,
                'pending_applications': pending_applications,
                'recent_jobs': recent_jobs,
                'recent_applications': recent_applications,
            })
        
        else:
            # Expert Dashboard Data
            # Get or create Expert profile
            try:
                expert = Expert.objects.get(user=user_obj)
            except Expert.DoesNotExist:
                # Try finding by OXID
                try:
                    expert = Expert.objects.get(oxid=user.get('oxid'))
                    # Associate with user if found
                    if not expert.user:
                        expert.user = user_obj
                        expert.save()
                except Expert.DoesNotExist:
                    # Create new Expert profile
                    expert = Expert.objects.create(
                        user=user_obj,
                        oxid=user.get('oxid'),
                        name=user.get('name'),
                        title=user.get('title', 'Professional'),
                        email=user.get('email'),
                        bio=user.get('bio', ''),
                        location=user.get('location', ''),
                        skills=user.get('skills', []),
                        certification_status='certified'
                    )
            
            # Get user's projects from database
            projects = expert.projects.all()
            
            # Get CV components
            education = expert.education.all()
            experiences = expert.experiences.all()
            certifications = expert.certifications.all()
            languages = expert.languages.all()
            publications = expert.publications.all()
            awards = expert.awards.all()
            
            # Get applications count
            from jobs.models import JobApplication
            applications_count = JobApplication.objects.filter(applicant=user_obj).count()
            
            # Get recent applications with status breakdown
            recent_applications = JobApplication.objects.filter(
                applicant=user_obj
            ).select_related('job', 'job__posted_by').order_by('-created_at')[:10]
            
            # Application status counts
            pending_count = JobApplication.objects.filter(applicant=user_obj, status='pending').count()
            accepted_count = JobApplication.objects.filter(applicant=user_obj, status='accepted').count()
            validated_count = JobApplication.objects.filter(applicant=user_obj, status='validated').count()
            rejected_count = JobApplication.objects.filter(applicant=user_obj, status='rejected').count()
            
            return render(request, 'dashboard.html', {
                'projects': projects,
                'education': education,
                'experiences': experiences,
                'certifications': certifications,
                'languages': languages,
                'publications': publications,
                'awards': awards,
                'profile_views': expert.profile_views,
                'applications_count': applications_count,
                'recent_applications': recent_applications,
                'pending_count': pending_count,
                'accepted_count': accepted_count,
                'validated_count': validated_count,
                'rejected_count': rejected_count,
            })
            
    except User.DoesNotExist:
        messages.error(request, 'User account not found')
        return redirect('login')


def expert_profile(request, oxid):
    """Expert profile page"""
    try:
        expert = Expert.objects.get(oxid=oxid)
    except Expert.DoesNotExist:
        messages.error(request, 'Expert not found')
        return redirect('home')
    
    # Get projects from database
    projects = expert.projects.all()
    
    # Get all CV components
    education = expert.education.all()
    certifications = expert.certifications.all()
    experiences = expert.experiences.all()
    languages = expert.languages.all()
    publications = expert.publications.all()
    awards = expert.awards.all()
    
    return render(request, 'expert_profile.html', {
        'expert': expert,
        'projects': projects,
        'education': education,
        'certifications': certifications,
        'experiences': experiences,
        'languages': languages,
        'publications': publications,
        'awards': awards,
    })


def cv_generator(request, oxid=None):
    """CV Generator page"""
    user = request.session.get('user')
    if not user:
        return redirect('login')
    
    # Get or create Expert profile
    from users.models import User
    expert = None
    
    # If oxid is provided in URL, fetch that specific expert
    if oxid:
        try:
            expert = Expert.objects.get(oxid=oxid)
        except Expert.DoesNotExist:
            messages.error(request, f'Expert with OXID {oxid} not found')
            return redirect('dashboard')
    else:
        # Otherwise, get or create the logged-in user's expert profile
        try:
            user_obj = User.objects.get(email=user.get('email'))
            
            # Try to get Expert profile by user first, then by OXID
            try:
                expert = Expert.objects.get(user=user_obj)
            except Expert.DoesNotExist:
                # Check if expert exists by OXID
                user_oxid = user.get('oxid')
                if user_oxid:
                    try:
                        expert = Expert.objects.get(oxid=user_oxid)
                        # Associate with user if found
                        if not expert.user:
                            expert.user = user_obj
                            expert.save()
                    except Expert.DoesNotExist:
                        pass
                
                # Create new Expert profile if not found
                if not expert:
                    expert_data = {
                        'user': user_obj,
                        'name': user.get('name', 'Expert'),
                        'title': user.get('title', 'Professional'),
                        'email': user.get('email'),
                        'bio': user.get('bio', ''),
                        'location': user.get('location', ''),
                        'skills': user.get('skills', []),
                        'certification_status': 'certified'
                    }
                    # Only include oxid if it exists (let default generate if not)
                    if user_oxid:
                        expert_data['oxid'] = user_oxid
                    expert = Expert.objects.create(**expert_data)
        except User.DoesNotExist:
            messages.error(request, 'User account not found')
            return redirect('login')
    
    # Get CV components from database
    cv_data = {
        'education': [],
        'experiences': [],
        'certifications': [],
        'languages': [],
        'publications': [],
        'awards': [],
        'projects': [],
    }
    
    if expert:
        cv_data = {
            'education': expert.education.all(),
            'experiences': expert.experiences.all(),
            'certifications': expert.certifications.all(),
            'languages': expert.languages.all(),
            'publications': expert.publications.all(),
            'awards': expert.awards.all(),
            'projects': expert.projects.all(),
        }
    
    return render(request, 'cv_generator.html', {
        'expert': expert,
        'today': timezone.now(),
        **cv_data,
    })


def download_cv_pdf(request, oxid=None):
    """Generate and download CV as PDF using WeasyPrint"""
    user = request.session.get('user')
    if not user:
        return redirect('login')
    
    # Get Expert profile - if oxid provided, use that expert, otherwise use logged-in user's expert
    expert = None
    
    if oxid:
        # Download CV for specific expert by OXID
        try:
            expert = Expert.objects.get(oxid=oxid)
        except Expert.DoesNotExist:
            messages.error(request, f'Expert with OXID {oxid} not found')
            return redirect('cv_generator')
    else:
        # Download CV for logged-in user
        try:
            user_obj = User.objects.get(email=user.get('email'))
            
            try:
                expert = Expert.objects.get(user=user_obj)
            except Expert.DoesNotExist:
                # Check if expert exists by OXID
                user_oxid = user.get('oxid')
                if user_oxid:
                    try:
                        expert = Expert.objects.get(oxid=user_oxid)
                        if not expert.user:
                            expert.user = user_obj
                            expert.save()
                    except Expert.DoesNotExist:
                        pass
                
                # Create new expert if still not found
                if not expert:
                    expert_data = {
                        'user': user_obj,
                        'name': user.get('name', 'Expert'),
                        'title': user.get('title', 'Professional'),
                        'email': user.get('email'),
                        'bio': user.get('bio', ''),
                        'location': user.get('location', ''),
                        'skills': user.get('skills', []),
                        'certification_status': 'certified'
                    }
                    # Only include oxid if it exists (let default generate if not)
                    if user_oxid:
                        expert_data['oxid'] = user_oxid
                    expert = Expert.objects.create(**expert_data)
        except User.DoesNotExist:
            messages.error(request, 'User account not found')
            return redirect('login')
    
    # Get CV components from database
    cv_data = {
        'education': [],
        'experiences': [],
        'certifications': [],
        'languages': [],
        'publications': [],
        'awards': [],
        'projects': [],
    }
    
    if expert:
        cv_data = {
            'education': expert.education.all(),
            'experiences': expert.experiences.all(),
            'certifications': expert.certifications.all(),
            'languages': expert.languages.all(),
            'publications': expert.publications.all(),
            'awards': expert.awards.all(),
            'projects': expert.projects.all(),
        }
    
    # Render the CV template for PDF
    html_string = render_to_string('cv_pdf.html', {
        'expert': expert,
        'user': user,
        'today': timezone.now(),
        **cv_data,
    })
    
    # Generate PDF with WeasyPrint
    try:
        # Configure fonts
        font_config = FontConfiguration()
        
        # Create HTML object from string
        html = HTML(string=html_string)
        
        # Generate PDF
        pdf_content = html.write_pdf(font_config=font_config)
        
        # Create response
        expert_name = expert.name if expert else user.get('name', 'Expert')
        response = HttpResponse(pdf_content, content_type='application/pdf')
        response['Content-Disposition'] = f'attachment; filename="CV_{expert_name.replace(" ", "_")}.pdf"'
        
        return response
        
    except Exception as e:
        messages.error(request, f'PDF generation failed: {str(e)}. Please try again or use the browser\'s Print to PDF feature.')
        return redirect('cv_generator')


def job_board(request):
    """Job board page"""
    from jobs.models import JobPost, JobApplication, JobType
    from django.db.models import Count
    
    # Get current user
    user = request.session.get('user')
    user_obj = None
    if user:
        try:
            user_obj = User.objects.get(email=user.get('email'))
        except User.DoesNotExist:
            pass
    
    # Get jobs from database, annotate with real applicant count
    jobs = JobPost.objects.filter(status='open').annotate(
        real_applicants_count=Count('applications')
    ).select_related('job_type').order_by('-created_at')
    
    # Get active job types for filtering
    job_types = JobType.objects.filter(is_active=True).order_by('name')
    
    # Check which jobs the user has applied to
    applied_job_ids = []
    if user_obj:
        applied_job_ids = list(
            JobApplication.objects.filter(applicant=user_obj)
            .values_list('job_id', flat=True)
        )
    
    return render(request, 'job_board.html', {
        'jobs': jobs,
        'job_types': job_types,
        'applied_job_ids': applied_job_ids,
    })


def add_project(request):
    """Add a new project"""
    if request.method == 'POST':
        user = request.session.get('user')
        if not user:
            return redirect('login')
        
        title = request.POST.get('title')
        description = request.POST.get('description')
        category = request.POST.get('category')
        date = request.POST.get('date')
        skills = request.POST.get('skills', '').split(',')
        skills = [s.strip() for s in skills if s.strip()]
        
        # Get expert profile from database
        try:
            user_obj = User.objects.get(email=user.get('email'))
            expert = Expert.objects.get(user=user_obj)
            
            # Create project in database
            Project.objects.create(
                expert=expert,
                title=title,
                description=description,
                category=category,
                date=date,
                skills=skills,
                image_url='https://images.unsplash.com/photo-1590337129924-6f0db5ebe5ca?w=600'
            )
            
            messages.success(request, 'Project added successfully!')
        except (User.DoesNotExist, Expert.DoesNotExist):
            messages.error(request, 'Expert profile not found')
        except Exception as e:
            messages.error(request, f'Error adding project: {str(e)}')
        
        return redirect('dashboard')
    
    return redirect('dashboard')


def delete_project(request, project_id):
    """Delete a project"""
    if request.method == 'POST':
        user = request.session.get('user')
        if not user:
            return redirect('login')
        
        try:
            user_obj = User.objects.get(email=user.get('email'))
            expert = Expert.objects.get(user=user_obj)
            project = get_object_or_404(Project, id=project_id, expert=expert)
            project.delete()
            messages.success(request, 'Project deleted successfully!')
        except (User.DoesNotExist, Expert.DoesNotExist):
            messages.error(request, 'Expert profile not found')
        except Exception as e:
            messages.error(request, f'Error deleting project: {str(e)}')
        
        return redirect('dashboard')
    
    return redirect('dashboard')


def company_works(request, id):
    """Company portfolio page"""
    # Sample company data
    company = {
        'id': id,
        'name': 'Urban Planning Consultants Inc.',
    }
    
    tag = request.GET.get('tag', '')
    featured = request.GET.get('featured', False)
    page = int(request.GET.get('page', 1))
    
    # Sample works
    works = []
    
    return render(request, 'company_works.html', {
        'company': company,
        'works': works,
        'tag': tag,
        'featured': featured,
        'page': page,
    })


def expert_search(request):
    """
    Public expert search page (no login required).
    Allows filtering by skills, location, availability.
    """
    from experts.matching import search_experts
    
    # Get search parameters
    query = request.GET.get('q', '')
    skills_param = request.GET.get('skills', '')
    location = request.GET.get('location', '')
    availability = request.GET.get('availability', '')
    
    # Parse skills (comma-separated)
    skills = [s.strip() for s in skills_param.split(',') if s.strip()] if skills_param else None
    
    # Search experts
    experts = search_experts(
        query=query,
        skills=skills,
        location=location,
        availability=availability if availability else None
    )
    
    # Get unique skills and locations for filters
    all_experts = Expert.objects.filter(certification_status='certified')
    available_skills = set()
    available_locations = set()
    
    for expert in all_experts:
        if expert.skills:
            available_skills.update(expert.skills)
        if expert.location:
            available_locations.add(expert.location)
    
    return render(request, 'expert_search.html', {
        'experts': experts[:50],  # Limit results
        'query': query,
        'skills': skills_param,
        'location': location,
        'availability': availability,
        'available_skills': sorted(available_skills),
        'available_locations': sorted(available_locations),
        'results_count': experts.count(),
    })
