from rest_framework import serializers
from .models import User
from experts.models import Expert


class RegisterSerializer(serializers.Serializer):
    name = serializers.CharField(max_length=200)
    email = serializers.EmailField()
    title = serializers.CharField(max_length=200, required=False, default='Professional')
    password = serializers.CharField(write_only=True, required=False)
    user_role = serializers.ChoiceField(
        choices=['expert', 'company', 'donor'],
        default='expert'
    )

    def validate_email(self, value):
        if User.objects.filter(email=value).exists():
            raise serializers.ValidationError("Email already registered")
        return value

    def create(self, validated_data):
        name = validated_data['name']
        email = validated_data['email']
        title = validated_data.get('title', 'Professional')
        password = validated_data.get('password', 'defaultpass123')
        user_role = validated_data.get('user_role', 'expert')

        # Split name into first and last name
        name_parts = name.split(' ', 1)
        first_name = name_parts[0]
        last_name = name_parts[1] if len(name_parts) > 1 else ''

        # Create User
        user = User.objects.create(
            username=email,
            email=email,
            first_name=first_name,
            last_name=last_name,
            user_role=user_role
        )
        user.set_password(password)
        user.save()

        # Generate unique OXID
        oxid = f'OX-{100000 + user.id}'

        # Create Expert profile
        expert = Expert.objects.create(
            user=user,
            oxid=oxid,
            name=name,
            email=email,
            title=title,
            bio='',
            avatar_url=f'https://api.dicebear.com/7.x/avataaars/svg?seed={name}',
            skills=[],
            location='',
            certification_status='certified'
        )

        return expert


class ExpertSerializer(serializers.ModelSerializer):
    class Meta:
        model = Expert
        fields = ['id', 'oxid', 'name', 'title', 'bio', 'email', 'location', 
                  'avatar_url', 'skills', 'certification_status', 'created_at']
