from django.core.management.base import BaseCommand
from jobs.models import JobType


class Command(BaseCommand):
    help = 'Create default job types for opportunities'

    def handle(self, *args, **options):
        job_types = [
            {
                'name': 'Opportunity',
                'description': 'General opportunity for expert engagement'
            },
            {
                'name': 'Proposal',
                'description': 'Request for proposal submission'
            },
            {
                'name': 'Consulting',
                'description': 'Consulting and advisory services'
            },
            {
                'name': 'Project',
                'description': 'Long-term project engagement'
            },
            {
                'name': 'Training',
                'description': 'Training and capacity building'
            },
            {
                'name': 'Research',
                'description': 'Research and study opportunities'
            },
        ]

        created_count = 0
        for job_type_data in job_types:
            job_type, created = JobType.objects.get_or_create(
                name=job_type_data['name'],
                defaults={'description': job_type_data['description']}
            )
            if created:
                created_count += 1
                self.stdout.write(
                    self.style.SUCCESS(f'Created job type: {job_type.name}')
                )
            else:
                self.stdout.write(
                    self.style.WARNING(f'Job type already exists: {job_type.name}')
                )

        self.stdout.write(
            self.style.SUCCESS(f'\nTotal created: {created_count} job types')
        )
