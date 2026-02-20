"""
Passenger WSGI file for Django application deployment
"""
import sys
import os

# Add project directory to Python path
INTERP = os.path.join(os.environ['HOME'], 'Projets', 'Expert-Showcase', 'env', 'bin', 'python')
if sys.executable != INTERP:
    os.execl(INTERP, INTERP, *sys.argv)

# Set up paths
cwd = os.getcwd()
sys.path.insert(0, cwd)

# Set Django settings module
os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'config.settings')

# Import Django WSGI application
from django.core.wsgi import get_wsgi_application
application = get_wsgi_application()
