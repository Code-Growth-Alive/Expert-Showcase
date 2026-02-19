"""
Views for managing expert CV components
"""
from django.shortcuts import render, redirect, get_object_or_404
from django.contrib import messages
from django.views.decorators.http import require_http_methods
from .models import Expert, Education, Experience, Accreditation, Language, Publication, Award


def _get_redirect_url(request):
    """Helper function to determine redirect URL based on referer"""
    referer = request.META.get('HTTP_REFERER', '')
    if 'cv-generator' in referer:
        return 'cv_generator'
    return 'dashboard'


@require_http_methods(["POST"])
def add_education(request):
    """Add education entry"""
    if not request.session.get('user'):
        return redirect('login')
    
    user_data = request.session.get('user')
    try:
        expert = Expert.objects.get(oxid=user_data.get('oxid'))
        
        Education.objects.create(
            expert=expert,
            degree=request.POST.get('degree'),
            institution=request.POST.get('institution'),
            field_of_study=request.POST.get('field_of_study', ''),
            year=request.POST.get('year'),
            description=request.POST.get('description', '')
        )
        messages.success(request, 'Education added successfully!')
    except Expert.DoesNotExist:
        messages.error(request, 'Expert profile not found')
    
    # Redirect back to the page they came from or dashboard
    referer = request.META.get('HTTP_REFERER', '')
    if 'cv-generator' in referer:
        return redirect(_get_redirect_url(request))
    return redirect('dashboard')


@require_http_methods(["POST"])
def delete_education(request, id):
    """Delete education entry"""
    if not request.session.get('user'):
        return redirect('login')
    
    user_data = request.session.get('user')
    try:
        expert = Expert.objects.get(oxid=user_data.get('oxid'))
        education = get_object_or_404(Education, id=id, expert=expert)
        education.delete()
        messages.success(request, 'Education deleted successfully!')
    except Expert.DoesNotExist:
        messages.error(request, 'Expert profile not found')
    
    # Redirect back to the page they came from or dashboard
    referer = request.META.get('HTTP_REFERER', '')
    if 'cv-generator' in referer:
        return redirect(_get_redirect_url(request))
    return redirect('dashboard')


@require_http_methods(["POST"])
def add_experience(request):
    """Add work experience"""
    if not request.session.get('user'):
        return redirect('login')
    
    user_data = request.session.get('user')
    try:
        expert = Expert.objects.get(oxid=user_data.get('oxid'))
        
        is_current = request.POST.get('is_current') == 'on'
        
        Experience.objects.create(
            expert=expert,
            title=request.POST.get('title'),
            company=request.POST.get('company'),
            location=request.POST.get('location', ''),
            start_date=request.POST.get('start_date'),
            end_date=request.POST.get('end_date', ''),
            description=request.POST.get('description', ''),
            is_current=is_current
        )
        messages.success(request, 'Experience added successfully!')
    except Expert.DoesNotExist:
        messages.error(request, 'Expert profile not found')
    
    return redirect(_get_redirect_url(request))


@require_http_methods(["POST"])
def delete_experience(request, id):
    """Delete experience entry"""
    if not request.session.get('user'):
        return redirect('login')
    
    user_data = request.session.get('user')
    try:
        expert = Expert.objects.get(oxid=user_data.get('oxid'))
        experience = get_object_or_404(Experience, id=id, expert=expert)
        experience.delete()
        messages.success(request, 'Experience deleted successfully!')
    except Expert.DoesNotExist:
        messages.error(request, 'Expert profile not found')
    
    return redirect(_get_redirect_url(request))


@require_http_methods(["POST"])
def add_certification(request):
    """Add certification/accreditation"""
    if not request.session.get('user'):
        return redirect('login')
    
    user_data = request.session.get('user')
    try:
        expert = Expert.objects.get(oxid=user_data.get('oxid'))
        
        Accreditation.objects.create(
            expert=expert,
            title=request.POST.get('title'),
            organization=request.POST.get('organization'),
            year=request.POST.get('year'),
            credential_id=request.POST.get('credential_id', ''),
            credential_url=request.POST.get('credential_url', '')
        )
        messages.success(request, 'Certification added successfully!')
    except Expert.DoesNotExist:
        messages.error(request, 'Expert profile not found')
    
    return redirect(_get_redirect_url(request))


@require_http_methods(["POST"])
def delete_certification(request, id):
    """Delete certification"""
    if not request.session.get('user'):
        return redirect('login')
    
    user_data = request.session.get('user')
    try:
        expert = Expert.objects.get(oxid=user_data.get('oxid'))
        cert = get_object_or_404(Accreditation, id=id, expert=expert)
        cert.delete()
        messages.success(request, 'Certification deleted successfully!')
    except Expert.DoesNotExist:
        messages.error(request, 'Expert profile not found')
    
    return redirect(_get_redirect_url(request))


@require_http_methods(["POST"])
def add_language(request):
    """Add language"""
    if not request.session.get('user'):
        return redirect('login')
    
    user_data = request.session.get('user')
    try:
        expert = Expert.objects.get(oxid=user_data.get('oxid'))
        
        Language.objects.create(
            expert=expert,
            name=request.POST.get('name'),
            proficiency=request.POST.get('proficiency')
        )
        messages.success(request, 'Language added successfully!')
    except Expert.DoesNotExist:
        messages.error(request, 'Expert profile not found')
    
    return redirect(_get_redirect_url(request))


@require_http_methods(["POST"])
def delete_language(request, id):
    """Delete language"""
    if not request.session.get('user'):
        return redirect('login')
    
    user_data = request.session.get('user')
    try:
        expert = Expert.objects.get(oxid=user_data.get('oxid'))
        language = get_object_or_404(Language, id=id, expert=expert)
        language.delete()
        messages.success(request, 'Language deleted successfully!')
    except Expert.DoesNotExist:
        messages.error(request, 'Expert profile not found')
    
    return redirect(_get_redirect_url(request))


@require_http_methods(["POST"])
def add_publication(request):
    """Add publication"""
    if not request.session.get('user'):
        return redirect('login')
    
    user_data = request.session.get('user')
    try:
        expert = Expert.objects.get(oxid=user_data.get('oxid'))
        
        Publication.objects.create(
            expert=expert,
            title=request.POST.get('title'),
            authors=request.POST.get('authors'),
            publication=request.POST.get('publication'),
            year=request.POST.get('year'),
            url=request.POST.get('url', ''),
            doi=request.POST.get('doi', ''),
            description=request.POST.get('description', '')
        )
        messages.success(request, 'Publication added successfully!')
    except Expert.DoesNotExist:
        messages.error(request, 'Expert profile not found')
    
    return redirect(_get_redirect_url(request))


@require_http_methods(["POST"])
def delete_publication(request, id):
    """Delete publication"""
    if not request.session.get('user'):
        return redirect('login')
    
    user_data = request.session.get('user')
    try:
        expert = Expert.objects.get(oxid=user_data.get('oxid'))
        pub = get_object_or_404(Publication, id=id, expert=expert)
        pub.delete()
        messages.success(request, 'Publication deleted successfully!')
    except Expert.DoesNotExist:
        messages.error(request, 'Expert profile not found')
    
    return redirect(_get_redirect_url(request))


@require_http_methods(["POST"])
def add_award(request):
    """Add award"""
    if not request.session.get('user'):
        return redirect('login')
    
    user_data = request.session.get('user')
    try:
        expert = Expert.objects.get(oxid=user_data.get('oxid'))
        
        Award.objects.create(
            expert=expert,
            title=request.POST.get('title'),
            issuer=request.POST.get('issuer'),
            year=request.POST.get('year'),
            description=request.POST.get('description', '')
        )
        messages.success(request, 'Award added successfully!')
    except Expert.DoesNotExist:
        messages.error(request, 'Expert profile not found')
    
    return redirect(_get_redirect_url(request))


@require_http_methods(["POST"])
def delete_award(request, id):
    """Delete award"""
    if not request.session.get('user'):
        return redirect('login')
    
    user_data = request.session.get('user')
    try:
        expert = Expert.objects.get(oxid=user_data.get('oxid'))
        award = get_object_or_404(Award, id=id, expert=expert)
        award.delete()
        messages.success(request, 'Award deleted successfully!')
    except Expert.DoesNotExist:
        messages.error(request, 'Expert profile not found')
    
    return redirect(_get_redirect_url(request))


@require_http_methods(["POST"])
def upload_avatar(request):
    """Upload profile picture"""
    if not request.session.get('user'):
        return redirect('login')
    
    user_data = request.session.get('user')
    try:
        expert = Expert.objects.get(oxid=user_data.get('oxid'))
        
        if 'avatar' in request.FILES:
            expert.avatar = request.FILES['avatar']
            expert.save()
            
            # Update session data
            user_data['avatar'] = expert.avatar.url
            request.session['user'] = user_data
            request.session.modified = True
            
            messages.success(request, 'Profile picture uploaded successfully!')
        else:
            messages.error(request, 'No file selected')
    except Expert.DoesNotExist:
        messages.error(request, 'Expert profile not found')
    
    return redirect(_get_redirect_url(request))
