"""
Context processors for Urban Track AI
"""


def user_context(request):
    """
    Add user from session to context for all templates
    """
    user = request.session.get('user', None)
    
    # Add is_authenticated flag for template checks
    if user:
        user['is_authenticated'] = True
    
    return {
        'user': user,
    }
