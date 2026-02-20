from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework import status
from django.contrib.auth import authenticate, login, logout
from .serializers import RegisterSerializer, ExpertSerializer


@api_view(['POST'])
@permission_classes([AllowAny])
def register_api(request):
    """API endpoint for user registration"""
    serializer = RegisterSerializer(data=request.data)
    if serializer.is_valid():
        expert = serializer.save()
        # Log the user in
        login(request, expert.user)
        
        # Return expert data
        expert_serializer = ExpertSerializer(expert)
        return Response(expert_serializer.data, status=status.HTTP_201_CREATED)
    
    return Response(serializer.errors, status=status.HTTP_400_BAD_REQUEST)


@api_view(['POST'])
@permission_classes([AllowAny])
def login_api(request):
    """API endpoint for user login"""
    email = request.data.get('email')
    password = request.data.get('password')
    
    if not email or not password:
        return Response(
            {'error': 'Email and password are required'},
            status=status.HTTP_400_BAD_REQUEST
        )
    
    # Authenticate by username (which is the email)
    user = authenticate(request, username=email, password=password)
    
    if user is not None:
        login(request, user)
        # Get expert profile
        try:
            expert = user.expert_profile
            expert_serializer = ExpertSerializer(expert)
            return Response(expert_serializer.data)
        except:
            return Response({
                'id': user.id,
                'email': user.email,
                'user_role': user.user_role
            })
    
    return Response(
        {'error': 'Invalid credentials'},
        status=status.HTTP_401_UNAUTHORIZED
    )


@api_view(['POST'])
def logout_api(request):
    """API endpoint for user logout"""
    logout(request)
    return Response({'message': 'Logged out successfully'})


@api_view(['GET'])
def current_user(request):
    """Get current authenticated user"""
    if request.user.is_authenticated:
        try:
            expert = request.user.expert_profile
            expert_serializer = ExpertSerializer(expert)
            return Response(expert_serializer.data)
        except:
            return Response({
                'id': request.user.id,
                'email': request.user.email,
                'user_role': request.user.user_role
            })
    return Response(
        {'error': 'Not authenticated'},
        status=status.HTTP_401_UNAUTHORIZED
    )
