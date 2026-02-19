from django.shortcuts import render, redirect, get_object_or_404
from django.contrib.auth import authenticate, login as auth_login, logout as auth_logout
from django.contrib.auth.decorators import login_required
from django.contrib import messages
from django.utils import timezone
from django.http import HttpResponse
from django.template.loader import render_to_string
from datetime import datetime
from weasyprint import HTML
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

SAMPLE_JOBS = [
    {
        'id': 'job-1',
        'title': 'Urban Settlement Upgrading Project Lead',
        'description': 'Leading comprehensive settlement upgrading program with community engagement. Seeking experienced urban planner with GIS expertise.',
        'jobType': 'opportunity',
        'requiredSkills': ['Urban Planning', 'GIS Mapping', 'Community Engagement', 'Project Management'],
        'location': 'Nairobi, Kenya',
        'budgetMin': '$15,000',
        'budgetMax': '$25,000',
        'duration': '6-8 months',
        'successProbability': 'high',
        'validationStatus': 'validated',
        'postedBy': 'City Planning Authority',
        'postedAt': datetime(2025, 12, 20),
        'applicants': 3,
    },
    {
        'id': 'job-2',
        'title': 'Sustainable Housing Design Consultant',
        'description': 'Design sustainable, affordable housing units using eco-friendly materials and innovative construction techniques.',
        'jobType': 'consulting',
        'requiredSkills': ['Architectural Design', 'Sustainability', 'BIM', 'Building Code Compliance'],
        'location': 'Lagos, Nigeria',
        'budgetMin': '$8,000',
        'budgetMax': '$15,000',
        'duration': '3-4 months',
        'successProbability': 'medium',
        'validationStatus': 'validated',
        'postedBy': 'Housing Development NGO',
        'postedAt': datetime(2025, 12, 18),
        'applicants': 5,
    },
]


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
    """Login page"""
    if request.method == 'POST':
        email = request.POST.get('email')
        password = request.POST.get('password')
        
        # Simple demo authentication
        for expert in SAMPLE_EXPERTS:
            if expert['email'] == email:
                # Store user info in session (convert datetime to string)
                user_data = expert.copy()
                if isinstance(user_data.get('created_at'), datetime):
                    user_data['created_at'] = user_data['created_at'].isoformat()
                request.session['user'] = user_data
                messages.success(request, 'Welcome back!')
                return redirect('dashboard')
        
        messages.error(request, 'Invalid credentials. Try elena@example.com or marcus@example.com')
    
    return render(request, 'login.html')


def register_view(request):
    """Registration page"""
    if request.method == 'POST':
        name = request.POST.get('name')
        email = request.POST.get('email')
        title = request.POST.get('title')
        user_role = request.POST.get('user_role', 'expert')
        
        # Create new user (simplified)
        new_user = {
            'id': len(SAMPLE_EXPERTS) + 1,
            'oxid': f'OX-{100000 + len(SAMPLE_EXPERTS)}',
            'name': name,
            'email': email,
            'title': title,
            'bio': '',
            'avatar': f'https://api.dicebear.com/7.x/avataaars/svg?seed={name}',
            'skills': [],
            'location': '',
            'projects_count': 0,
            'created_at': timezone.now().isoformat(),
            'user_role': user_role,
            'certification_status': 'pending',
        }
        
        request.session['user'] = new_user
        messages.success(request, f'Account created! Your OXID is {new_user["oxid"]}')
        return redirect('dashboard')
    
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
    
    # Get or create Expert profile
    from users.models import User
    try:
        user_obj = User.objects.get(email=user.get('email'))
        
        # Try to get Expert profile by user first, then by OXID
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
    except User.DoesNotExist:
        messages.error(request, 'User account not found')
        return redirect('login')
    
    # Get user's projects from database
    projects = expert.projects.all()
    
    # Get CV components
    education = expert.education.all()
    experiences = expert.experiences.all()
    certifications = expert.certifications.all()
    languages = expert.languages.all()
    publications = expert.publications.all()
    awards = expert.awards.all()
    
    return render(request, 'dashboard.html', {
        'projects': projects,
        'education': education,
        'experiences': experiences,
        'certifications': certifications,
        'languages': languages,
        'publications': publications,
        'awards': awards,
        'profile_views': expert.profile_views,
    })


def expert_profile(request, oxid):
    """Expert profile page"""
    try:
        expert = Expert.objects.get(oxid=oxid)
    except Expert.DoesNotExist:
        messages.error(request, 'Expert not found')
        return redirect('home')
    
    # Get projects from database
    projects = expert.projects.all()
    
    # Get CV components
    education = expert.education.all()
    certifications = expert.certifications.all()
    experiences = expert.experiences.all()
    
    return render(request, 'expert_profile.html', {
        'expert': expert,
        'projects': projects,
        'education': education,
        'certifications': certifications,
        'experiences': experiences,
    })


def cv_generator(request):
    """CV Generator page"""
    user = request.session.get('user')
    if not user:
        return redirect('login')
    
    # Get or create Expert profile
    from users.models import User
    expert = None
    try:
        user_obj = User.objects.get(email=user.get('email'))
        
        # Try to get Expert profile by user first, then by OXID
        try:
            expert = Expert.objects.get(user=user_obj)
        except Expert.DoesNotExist:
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
        'today': timezone.now(),
        **cv_data,
    })


def download_cv_pdf(request):
    """Generate and download CV as PDF"""
    user = request.session.get('user')
    if not user:
        return redirect('login')
    
    # Get or create Expert profile (same logic as cv_generator)
    from users.models import User
    expert = None
    try:
        user_obj = User.objects.get(email=user.get('email'))
        
        try:
            expert = Expert.objects.get(user=user_obj)
        except Expert.DoesNotExist:
            try:
                expert = Expert.objects.get(oxid=user.get('oxid'))
                if not expert.user:
                    expert.user = user_obj
                    expert.save()
            except Expert.DoesNotExist:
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
        'user': user,
        'today': timezone.now(),
        **cv_data,
    })
    
    # Generate PDF
    html = HTML(string=html_string, base_url=request.build_absolute_uri('/'))
    pdf_file = html.write_pdf()
    
    # Create response
    response = HttpResponse(pdf_file, content_type='application/pdf')
    response['Content-Disposition'] = f'attachment; filename="CV_{user.get("name", "Expert").replace(" ", "_")}.pdf"'
    
    return response


def job_board(request):
    """Job board page"""
    return render(request, 'job_board.html', {
        'jobs': SAMPLE_JOBS,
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
        
        # Create new project (in-memory for now)
        new_project = {
            'id': len(SAMPLE_PROJECTS.get(user.get('oxid'), [])) + 1,
            'title': title,
            'description': description,
            'category': category,
            'date': date,
            'skills': skills,
            'imageUrl': 'https://images.unsplash.com/photo-1590337129924-6f0db5ebe5ca?w=600',
        }
        
        oxid = user.get('oxid')
        if oxid not in SAMPLE_PROJECTS:
            SAMPLE_PROJECTS[oxid] = []
        SAMPLE_PROJECTS[oxid].append(new_project)
        
        messages.success(request, 'Project added successfully!')
        return redirect('dashboard')
    
    return redirect('dashboard')


def delete_project(request, project_id):
    """Delete a project"""
    if request.method == 'POST':
        user = request.session.get('user')
        if not user:
            return redirect('login')
        
        oxid = user.get('oxid')
        if oxid in SAMPLE_PROJECTS:
            SAMPLE_PROJECTS[oxid] = [
                p for p in SAMPLE_PROJECTS[oxid] 
                if p['id'] != int(project_id)
            ]
            messages.success(request, 'Project deleted successfully!')
        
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
