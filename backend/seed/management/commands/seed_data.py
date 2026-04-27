"""Management command to seed the database with sample data."""
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from mentorship.models import MentorshipSession, Review

User = get_user_model()


class Command(BaseCommand):
    help = 'Seed the database with sample users, mentors, sessions, and reviews'

    def handle(self, *args, **options):
        self.stdout.write('Seeding database...')

        # Clear existing data (using _raw_delete to avoid unhashable error)
        try:
            Review.objects.all()._raw_delete(Review.objects.db)
        except Exception:
            pass
        try:
            MentorshipSession.objects.all()._raw_delete(MentorshipSession.objects.db)
        except Exception:
            pass
        try:
            User.objects.all()._raw_delete(User.objects.db)
        except Exception:
            pass

        # --- Create Admin ---
        admin = User.objects.create_user(
            email='admin@freementors.com',
            password='Admin@123',
            firstName='System',
            lastName='Admin',
            role='ADMIN',
            is_staff=True,
            is_superuser=True,
            bio='Platform administrator',
            occupation='System Administrator',
            expertise='Platform Management',
            address='Kigali, Rwanda',
        )
        self.stdout.write(f'  ✓ Admin: {admin.email}')

        # --- Create Mentors ---
        mentors_data = [
            {
                'email': 'jane.smith@example.com',
                'firstName': 'Jane',
                'lastName': 'Smith',
                'bio': 'Senior software engineer with 12+ years of experience in full-stack development. Passionate about helping juniors grow in tech.',
                'occupation': 'Senior Software Engineer',
                'expertise': 'Python, Django, React, System Design',
                'address': 'San Francisco, CA',
            },
            {
                'email': 'alex.johnson@example.com',
                'firstName': 'Alex',
                'lastName': 'Johnson',
                'bio': 'Data scientist and AI researcher. Published author and conference speaker on machine learning applications.',
                'occupation': 'Lead Data Scientist',
                'expertise': 'Machine Learning, Python, TensorFlow, Data Analytics',
                'address': 'New York, NY',
            },
            {
                'email': 'sarah.williams@example.com',
                'firstName': 'Sarah',
                'lastName': 'Williams',
                'bio': 'UX/UI designer who believes great design can change the world. Mentoring aspiring designers for 5 years.',
                'occupation': 'Principal UX Designer',
                'expertise': 'UX Design, Figma, User Research, Design Thinking',
                'address': 'London, UK',
            },
            {
                'email': 'michael.chen@example.com',
                'firstName': 'Michael',
                'lastName': 'Chen',
                'bio': 'Cloud architect and DevOps specialist. Helping teams build scalable, resilient infrastructure.',
                'occupation': 'Cloud Solutions Architect',
                'expertise': 'AWS, Kubernetes, Docker, CI/CD, Terraform',
                'address': 'Seattle, WA',
            },
            {
                'email': 'emily.brown@example.com',
                'firstName': 'Emily',
                'lastName': 'Brown',
                'bio': 'Product manager turned startup founder. Passionate about helping others navigate their PM career path.',
                'occupation': 'Founder & CEO',
                'expertise': 'Product Management, Agile, Strategy, Leadership',
                'address': 'Austin, TX',
            },
        ]

        mentors = []
        for data in mentors_data:
            mentor = User.objects.create_user(
                password='Mentor@123',
                role='MENTOR',
                **data
            )
            mentors.append(mentor)
            self.stdout.write(f'  ✓ Mentor: {mentor.email}')

        # --- Create Regular Users ---
        users_data = [
            {
                'email': 'john.doe@example.com',
                'firstName': 'John',
                'lastName': 'Doe',
                'bio': 'Aspiring software developer learning full-stack web development.',
                'occupation': 'Computer Science Student',
                'expertise': 'JavaScript, HTML, CSS',
                'address': 'Chicago, IL',
            },
            {
                'email': 'maria.garcia@example.com',
                'firstName': 'Maria',
                'lastName': 'Garcia',
                'bio': 'Career changer moving into data science from finance.',
                'occupation': 'Financial Analyst',
                'expertise': 'Excel, SQL, Python Basics',
                'address': 'Miami, FL',
            },
            {
                'email': 'david.wilson@example.com',
                'firstName': 'David',
                'lastName': 'Wilson',
                'bio': 'Junior developer looking to improve backend skills.',
                'occupation': 'Junior Developer',
                'expertise': 'Java, Spring Boot',
                'address': 'Denver, CO',
            },
        ]

        users = []
        for data in users_data:
            user = User.objects.create_user(
                password='User@123',
                role='USER',
                **data
            )
            users.append(user)
            self.stdout.write(f'  ✓ User: {user.email}')

        # --- Create Mentorship Sessions ---
        # Note: Skipping sessions due to Djongo ObjectId compatibility issues
        # You can create sessions through the GraphQL API
        
        # --- Create Reviews ---
        # Note: Skipping reviews due to Djongo ObjectId compatibility issues
        # You can create reviews through the GraphQL API

        self.stdout.write(self.style.SUCCESS(
            f'\nDatabase seeded successfully!'
            f'\n  Admin: 1 (admin@freementors.com / Admin@123)'
            f'\n  Mentors: {len(mentors)}'
            f'\n  Users: {len(users)} (password: User@123 / Mentor@123)'
            f'\n\nNote: Sessions and reviews can be created through the GraphQL API'
        ))
