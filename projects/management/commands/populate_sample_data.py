from django.core.management.base import BaseCommand
from django.utils import timezone
from datetime import timedelta
from users.models import User
from experts.models import Expert, Experience, Education, Language, Award, Publication
from jobs.models import JobPost, JobType, JobApplication
from projects.models import Project


class Command(BaseCommand):
    help = 'Populate database with sample data (5+ items for each category)'

    def handle(self, *args, **options):
        self.stdout.write('Creating sample data...\n')
        
        # Create users
        users = self.create_users()
        experts_list = self.create_experts(users)
        self.create_jobs(users)
        
        self.stdout.write(self.style.SUCCESS('\n✓ Sample data created successfully!'))

    def create_users(self):
        """Create 10 sample users"""
        self.stdout.write('Creating users...')
        users = []
        
        user_data = [
            {'email': 'elena.martinez@example.com', 'first_name': 'Elena', 'last_name': 'Martinez', 'role': 'expert'},
            {'email': 'marcus.okafor@example.com', 'first_name': 'Marcus', 'last_name': 'Okafor', 'role': 'expert'},
            {'email': 'amara.njeri@example.com', 'first_name': 'Amara', 'last_name': 'Njeri', 'role': 'expert'},
            {'email': 'david.kim@example.com', 'first_name': 'David', 'last_name': 'Kim', 'role': 'expert'},
            {'email': 'fatima.hassan@example.com', 'first_name': 'Fatima', 'last_name': 'Hassan', 'role': 'expert'},
            {'email': 'city.planning@nairobi.ke', 'first_name': 'Nairobi', 'last_name': 'City Planning', 'role': 'company'},
            {'email': 'urbandev@lagos.ng', 'first_name': 'Lagos', 'last_name': 'Urban Development', 'role': 'company'},
            {'email': 'greenarch@example.com', 'first_name': 'Green', 'last_name': 'Architecture Ltd', 'role': 'company'},
            {'email': 'smart.cities@example.com', 'first_name': 'Smart Cities', 'last_name': 'Initiative', 'role': 'company'},
            {'email': 'housing.dev@example.com', 'first_name': 'Housing', 'last_name': 'Development NGO', 'role': 'company'},
        ]
        
        for data in user_data:
            user, created = User.objects.get_or_create(
                email=data['email'],
                defaults={
                    'username': data['email'].split('@')[0],
                    'first_name': data['first_name'],
                    'last_name': data['last_name'],
                    'user_role': data['role'],
                }
            )
            if created:
                user.set_password('password123')
                user.save()
                self.stdout.write(f'  ✓ Created user: {user.first_name} {user.last_name}')
            else:
                self.stdout.write(f'  - User exists: {user.first_name} {user.last_name}')
            users.append(user)
        
        return users

    def create_experts(self, users):
        """Create expert profiles for expert users"""
        self.stdout.write('\nCreating expert profiles...')
        experts_list = []
        expert_users = [u for u in users if u.user_role == 'expert']
        
        skills_sets = [
            ['Urban Planning', 'GIS Mapping', 'Community Engagement', 'Project Management'],
            ['Infrastructure Design', 'Civil Engineering', 'AutoCAD', 'Cost Estimation'],
            ['GIS Analysis', 'Data Visualization', 'Remote Sensing', 'Python'],
            ['Sustainable Architecture', 'LEED Certification', 'BIM', 'Energy Modeling'],
            ['Transportation Planning', 'Traffic Engineering', 'Public Transit Design', 'Smart Mobility'],
        ]
        
        titles = [
            'Senior Urban Planner',
            'Infrastructure Specialist',
            'GIS Analyst',
            'Sustainable Design Architect',
            'Transportation Engineer',
        ]
        
        for idx, user in enumerate(expert_users):
            expert, created = Expert.objects.get_or_create(
                user=user,
                defaults={
                    'name': f'{user.first_name} {user.last_name}',
                    'title': titles[idx % len(titles)],
                    'email': user.email,
                    'bio': f'Experienced professional with {10 + idx} years in urban development and planning.',
                    'skills': skills_sets[idx % len(skills_sets)],
                    'certification_status': 'certified',
                    'location': ['Nairobi, Kenya', 'Lagos, Nigeria', 'Kigali, Rwanda', 'Accra, Ghana', 'Cairo, Egypt'][idx % 5],
                    'availability_status': 'available',
                    'hourly_rate': 50 + (idx * 10),
                    'daily_rate': 400 + (idx * 100),
                }
            )
            
            if created:
                # Add experience
                Experience.objects.create(
                    expert=expert,
                    title=titles[idx % len(titles)],
                    company=f'Previous Company {idx + 1}',
                    location=expert.location,
                    start_date='2015-01-01',
                    end_date=None,
                    current=True,
                    description=f'Leading urban development projects and initiatives.',
                )
                
                # Add education
                Education.objects.create(
                    expert=expert,
                    institution=f'University of {expert.location.split(",")[0]}',
                    degree='Master of Urban Planning',
                    field_of_study='Urban Planning and Development',
                    start_date='2010-09-01',
                    end_date='2014-06-01',
                )
                
                # Add language
                Language.objects.create(
                    expert=expert,
                    name='English',
                    proficiency='native',
                )
                
                self.stdout.write(f'  ✓ Created expert: {user.first_name} {user.last_name}')
            else:
                self.stdout.write(f'  - Expert exists: {user.first_name} {user.last_name}')
            
            experts_list.append(expert)
        
        return experts_list

    def create_jobs(self, users):
        """Create 10+ sample job postings"""
        self.stdout.write('\nCreating job opportunities...')
        
        company_users = [u for u in users if u.user_role == 'company']
        job_types = list(JobType.objects.filter(is_active=True))
        
        if not job_types:
            self.stdout.write(self.style.WARNING('  ! No job types found. Run create_job_types first.'))
            return
        
        job_data = [
            {
                'title': 'Urban Settlement Upgrading Project Lead',
                'description': 'Leading comprehensive settlement upgrading program with community engagement. Seeking experienced urban planner with GIS expertise and proven track record in community-based projects.',
                'skills': ['Urban Planning', 'GIS Mapping', 'Community Engagement', 'Project Management'],
                'location': 'Nairobi, Kenya',
                'budget_min': '$15,000',
                'budget_max': '$25,000',
                'duration': '6-8 months',
            },
            {
                'title': 'Sustainable Housing Design Consultant',
                'description': 'Design sustainable, affordable housing units using eco-friendly materials and innovative construction techniques. Focus on energy efficiency and climate resilience.',
                'skills': ['Architectural Design', 'Sustainability', 'BIM', 'Building Code Compliance'],
                'location': 'Lagos, Nigeria',
                'budget_min': '$8,000',
                'budget_max': '$15,000',
                'duration': '3-4 months',
            },
            {
                'title': 'Transportation Infrastructure Assessment',
                'description': 'Conduct comprehensive assessment of existing transportation infrastructure and develop recommendations for improvements and expansion.',
                'skills': ['Transportation Planning', 'Traffic Engineering', 'Infrastructure Assessment', 'Data Analysis'],
                'location': 'Kigali, Rwanda',
                'budget_min': '$12,000',
                'budget_max': '$20,000',
                'duration': '4 months',
            },
            {
                'title': 'Smart City Technology Integration',
                'description': 'Support integration of smart city technologies including IoT sensors, data analytics platforms, and citizen engagement apps.',
                'skills': ['Smart Cities', 'IoT', 'Data Analytics', 'Urban Technology'],
                'location': 'Accra, Ghana',
                'budget_min': '$18,000',
                'budget_max': '$30,000',
                'duration': '8-12 months',
            },
            {
                'title': 'Public Space Redesign and Revitalization',
                'description': 'Redesign public spaces to enhance community engagement, accessibility, and environmental sustainability.',
                'skills': ['Landscape Architecture', 'Urban Design', 'Community Planning', '3D Modeling'],
                'location': 'Cairo, Egypt',
                'budget_min': '$10,000',
                'budget_max': '$18,000',
                'duration': '5 months',
            },
            {
                'title': 'Climate Resilience Strategy Development',
                'description': 'Develop comprehensive climate resilience strategy for urban areas, including flood management, heat island mitigation, and green infrastructure.',
                'skills': ['Climate Planning', 'Environmental Science', 'Risk Assessment', 'GIS'],
                'location': 'Dar es Salaam, Tanzania',
                'budget_min': '$20,000',
                'budget_max': '$35,000',
                'duration': '6 months',
            },
            {
                'title': 'Informal Settlement Mapping and Analysis',
                'description': 'Use GIS and remote sensing to map informal settlements and analyze infrastructure needs for targeted interventions.',
                'skills': ['GIS', 'Remote Sensing', 'Data Analysis', 'Cartography'],
                'location': 'Johannesburg, South Africa',
                'budget_min': '$9,000',
                'budget_max': '$16,000',
                'duration': '3 months',
            },
            {
                'title': 'Water and Sanitation Systems Upgrade',
                'description': 'Design and oversee upgrade of water and sanitation systems in underserved urban neighborhoods.',
                'skills': ['Civil Engineering', 'Water Systems', 'Sanitation', 'Project Management'],
                'location': 'Addis Ababa, Ethiopia',
                'budget_min': '$22,000',
                'budget_max': '$40,000',
                'duration': '9-12 months',
            },
            {
                'title': 'Transit-Oriented Development Planning',
                'description': 'Create development plan for transit-oriented communities around new metro stations.',
                'skills': ['Urban Planning', 'Transportation', 'Mixed-Use Development', 'Zoning'],
                'location': 'Abidjan, Côte d\'Ivoire',
                'budget_min': '$16,000',
                'budget_max': '$28,000',
                'duration': '7 months',
            },
            {
                'title': 'Heritage Conservation and Urban Renewal',
                'description': 'Balance heritage conservation with urban renewal in historic city center. Develop guidelines for adaptive reuse.',
                'skills': ['Heritage Conservation', 'Urban Renewal', 'Architecture', 'Historic Preservation'],
                'location': 'Zanzibar, Tanzania',
                'budget_min': '$14,000',
                'budget_max': '$24,000',
                'duration': '5-6 months',
            },
        ]
        
        for idx, data in enumerate(job_data):
            company = company_users[idx % len(company_users)]
            job_type = job_types[idx % len(job_types)]
            
            job, created = JobPost.objects.get_or_create(
                title=data['title'],
                posted_by=company,
                defaults={
                    'company_name': company.name,
                    'description': data['description'],
                    'job_type': job_type,
                    'required_skills': data['skills'],
                    'location': data['location'],
                    'budget_min': data['budget_min'],
                    'budget_max': data['budget_max'],
                    'duration': data['duration'],
                    'status': 'open',
                    'validation_status': 'validated',
                    'success_probability': ['high', 'medium', 'high'][idx % 3],
                }
            )
            
            if created:
                self.stdout.write(f'  ✓ Created job: {job.title}')
            else:
                self.stdout.write(f'  - Job exists: {job.title}')
