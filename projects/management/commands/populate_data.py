"""
Management command to populate database with sample data
"""
from django.core.management.base import BaseCommand
from django.contrib.auth.hashers import make_password
from users.models import User
from experts.models import Expert
from projects.models import Project
from jobs.models import JobPost
from datetime import datetime


class Command(BaseCommand):
    help = 'Populate database with sample Urban Track AI data'

    def handle(self, *args, **options):
        self.stdout.write('Populating database with sample data...')
        
        # Create sample users and experts
        self.create_experts()
        
        # Create sample projects
        self.create_projects()
        
        # Create sample jobs
        self.create_jobs()
        
        self.stdout.write(self.style.SUCCESS('✓ Database populated successfully!'))
    
    def create_experts(self):
        """Create sample expert users"""
        experts_data = [
            {
                'email': 'elena@example.com',
                'username': 'elena',
                'password': 'password123',
                'name': 'Elena Rodriguez',
                'title': 'Senior Urban Planner',
                'bio': 'Experienced urban planner with 15+ years in sustainable city development across Africa. Specialized in participatory planning and community-driven design.',
                'location': 'Nairobi, Kenya',
                'skills': ['Urban Planning', 'GIS Mapping', 'Community Engagement', 'Policy Analysis', 'Sustainable Development'],
                'certification_status': 'certified',
            },
            {
                'email': 'marcus@example.com',
                'username': 'marcus',
                'password': 'password123',
                'name': 'Marcus Okonkwo',
                'title': 'Infrastructure Engineer',
                'bio': 'Civil engineer focused on resilient infrastructure and smart city technologies. Led major bridge and transit projects in West Africa.',
                'location': 'Lagos, Nigeria',
                'skills': ['Civil Engineering', 'Infrastructure Design', 'Project Management', 'BIM', 'Smart Cities'],
                'certification_status': 'certified',
            },
            {
                'email': 'amara@example.com',
                'username': 'amara',
                'password': 'password123',
                'name': 'Amara Diallo',
                'title': 'Housing & Settlement Specialist',
                'bio': 'Expert in affordable housing and informal settlement upgrading. Advocate for inclusive urban development and community-led initiatives.',
                'location': 'Dakar, Senegal',
                'skills': ['Housing Policy', 'Settlement Upgrading', 'Social Impact', 'Community Development', 'Urban Design'],
                'certification_status': 'certified',
            },
        ]
        
        for expert_data in experts_data:
            # Create user
            user, created = User.objects.get_or_create(
                email=expert_data['email'],
                defaults={
                    'username': expert_data['username'],
                    'password': make_password(expert_data['password']),
                    'user_role': 'expert',
                }
            )
            
            if created:
                # Create expert profile
                expert = Expert.objects.create(
                    user=user,
                    name=expert_data['name'],
                    title=expert_data['title'],
                    bio=expert_data['bio'],
                    email=expert_data['email'],
                    location=expert_data['location'],
                    avatar_url=f"https://api.dicebear.com/7.x/avataaars/svg?seed={expert_data['name']}",
                    skills=expert_data['skills'],
                    certification_status=expert_data['certification_status'],
                )
                self.stdout.write(f'  ✓ Created expert: {expert.name} ({expert.oxid})')
    
    def create_projects(self):
        """Create sample projects"""
        elena = Expert.objects.filter(email='elena@example.com').first()
        marcus = Expert.objects.filter(email='marcus@example.com').first()
        
        if elena:
            Project.objects.create(
                expert=elena,
                title='Kibera Settlement Upgrading',
                description='Led comprehensive upgrading of informal settlements with community participation, improving infrastructure and housing quality.',
                category='Urban Planning',
                date='2022-2023',
                skills=['Community Engagement', 'GIS Mapping', 'Urban Design'],
                image_url='https://images.unsplash.com/photo-1590337129924-6f0db5ebe5ca?w=600',
            )
            Project.objects.create(
                expert=elena,
                title='Green Transit Corridors',
                description='Designed sustainable transit-oriented development corridors integrating green spaces and pedestrian infrastructure.',
                category='Transportation',
                date='2021',
                skills=['Urban Planning', 'Sustainable Development', 'GIS'],
                image_url='https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600',
            )
            self.stdout.write(f'  ✓ Created {elena.projects.count()} projects for {elena.name}')
        
        if marcus:
            Project.objects.create(
                expert=marcus,
                title='Third Mainland Bridge Rehabilitation',
                description='Structural assessment and rehabilitation design for one of Africas longest bridges, ensuring 50-year lifespan extension.',
                category='Infrastructure',
                date='2022',
                skills=['Civil Engineering', 'Structural Analysis', 'Project Management'],
                image_url='https://images.unsplash.com/photo-1576053139183-835a123c0c37?w=600',
            )
            self.stdout.write(f'  ✓ Created {marcus.projects.count()} projects for {marcus.name}')
    
    def create_jobs(self):
        """Create sample job posts"""
        # Create a company user
        company_user, created = User.objects.get_or_create(
            email='company@example.com',
            defaults={
                'username': 'urbanplanning',
                'password': make_password('password123'),
                'user_role': 'company',
            }
        )
        
        JobPost.objects.create(
            posted_by=company_user,
            company_name='City Planning Authority',
            title='Urban Settlement Upgrading Project Lead',
            description='Leading comprehensive settlement upgrading program with community engagement. Seeking experienced urban planner with GIS expertise.',
            job_type='opportunity',
            required_skills=['Urban Planning', 'GIS Mapping', 'Community Engagement', 'Project Management'],
            location='Nairobi, Kenya',
            budget_min='$15,000',
            budget_max='$25,000',
            duration='6-8 months',
            success_probability='high',
            validation_status='validated',
            applicants_count=3,
        )
        
        JobPost.objects.create(
            posted_by=company_user,
            company_name='Housing Development NGO',
            title='Sustainable Housing Design Consultant',
            description='Design sustainable, affordable housing units using eco-friendly materials and innovative construction techniques.',
            job_type='consulting',
            required_skills=['Architectural Design', 'Sustainability', 'BIM', 'Building Code Compliance'],
            location='Lagos, Nigeria',
            budget_min='$8,000',
            budget_max='$15,000',
            duration='3-4 months',
            success_probability='medium',
            validation_status='validated',
            applicants_count=5,
        )
        
        self.stdout.write(f'  ✓ Created {JobPost.objects.count()} job posts')
