"""Tests for mentorship GraphQL API."""
from django.test import TestCase
from django.contrib.auth import get_user_model
from graphene_django.utils.testing import GraphQLTestCase
from config.schema import schema
from .models import MentorshipSession, Review
import json

User = get_user_model()


class MentorshipModelTest(TestCase):
    """Tests for mentorship models."""

    def setUp(self):
        self.mentor = User.objects.create_user(
            email='mentor@example.com', password='Test@123',
            firstName='Mentor', lastName='User', role='MENTOR',
        )
        self.mentee = User.objects.create_user(
            email='mentee@example.com', password='Test@123',
            firstName='Mentee', lastName='User',
        )

    def test_create_session(self):
        session = MentorshipSession.objects.create(
            mentor=self.mentor, mentee=self.mentee,
            questions='Test question', menteeEmail=self.mentee.email,
        )
        self.assertEqual(session.status, 'PENDING')
        self.assertEqual(session.mentor, self.mentor)

    def test_create_review(self):
        review = Review.objects.create(
            mentor=self.mentor, mentee=self.mentee,
            rating=5, comment='Great mentor!',
        )
        self.assertEqual(review.rating, 5)
        self.assertFalse(review.isHidden)


class MentorshipSessionTest(GraphQLTestCase):
    """Tests for session GraphQL mutations."""
    GRAPHQL_SCHEMA = schema

    def setUp(self):
        self.mentor = User.objects.create_user(
            email='mentor@test.com', password='Test@123',
            firstName='Mentor', lastName='Test', role='MENTOR',
        )
        self.mentee = User.objects.create_user(
            email='mentee@test.com', password='Test@123',
            firstName='Mentee', lastName='Test',
        )
        self.admin = User.objects.create_superuser(
            email='admin@test.com', password='Admin@123',
            firstName='Admin', lastName='Test',
        )

    def test_create_session_unauthenticated(self):
        response = self.query(f'''
            mutation {{
                createMentorshipSessionRequest(
                    mentorId: "{self.mentor.id}",
                    questions: "Help me learn"
                ) {{
                    success
                    message
                }}
            }}
        ''')
        content = json.loads(response.content)
        data = content['data']['createMentorshipSessionRequest']
        self.assertFalse(data['success'])
        self.assertIn('Authentication', data['message'])
