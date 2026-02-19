"""
Context processors for Urban Track AI
"""


def user_context(request):
    """
    Add user from session to context for all templates
    """
    user = request.session.get('user', None)
    return {
        'user': user,
    }
