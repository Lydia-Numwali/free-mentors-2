"""Tests for accounts GraphQL API."""
from django.test import TestCase, RequestFactory
from django.contrib.auth import get_user_model
from graphene_django.utils.testing import GraphQLTestCase
from config.schema import schema
import json

User = get_user_model()


class UserModelTest(TestCase):
    """Tests for the User model."""

    def test_create_user(self):
        user = User.objects.create_user(
            email='test@example.com',
            password='Test@123',
            firstName='Test',
            lastName='User',
        )
        self.assertEqual(user.email, 'test@example.com')
        self.assertEqual(user.role, 'USER')
        self.assertTrue(user.check_password('Test@123'))

    def test_create_superuser(self):
        admin = User.objects.create_superuser(
            email='admin@example.com',
            password='Admin@123',
            firstName='Admin',
            lastName='User',
        )
        self.assertEqual(admin.role, 'ADMIN')
        self.assertTrue(admin.is_staff)
        self.assertTrue(admin.is_superuser)

    def test_email_required(self):
        with self.assertRaises(ValueError):
            User.objects.create_user(
                email='',
                password='Test@123',
                firstName='Test',
                lastName='User',
            )


class AccountsMutationTest(GraphQLTestCase):
    """Tests for accounts GraphQL mutations."""
    GRAPHQL_SCHEMA = schema

    def test_create_user_account(self):
        response = self.query('''
            mutation {
                createUserAccount(input: {
                    firstName: "John",
                    lastName: "Doe",
                    email: "john@example.com",
                    password: "Test@123",
                    bio: "Test bio",
                    occupation: "Developer"
                }) {
                    success
                    message
                    token
                    user {
                        firstName
                        lastName
                        email
                        role
                    }
                }
            }
        ''')
        content = json.loads(response.content)
        self.assertResponseNoErrors(response)
        data = content['data']['createUserAccount']
        self.assertTrue(data['success'])
        self.assertIsNotNone(data['token'])
        self.assertEqual(data['user']['firstName'], 'John')
        self.assertEqual(data['user']['role'], 'USER')

    def test_create_duplicate_user(self):
        User.objects.create_user(
            email='existing@example.com',
            password='Test@123',
            firstName='Existing',
            lastName='User',
        )
        response = self.query('''
            mutation {
                createUserAccount(input: {
                    firstName: "New",
                    lastName: "User",
                    email: "existing@example.com",
                    password: "Test@123"
                }) {
                    success
                    message
                }
            }
        ''')
        content = json.loads(response.content)
        data = content['data']['createUserAccount']
        self.assertFalse(data['success'])
        self.assertIn('already exists', data['message'])

    def test_login_user(self):
        User.objects.create_user(
            email='login@example.com',
            password='Test@123',
            firstName='Login',
            lastName='User',
        )
        response = self.query('''
            mutation {
                loginUser(email: "login@example.com", password: "Test@123") {
                    success
                    message
                    token
                    user {
                        email
                    }
                }
            }
        ''')
        content = json.loads(response.content)
        data = content['data']['loginUser']
        self.assertTrue(data['success'])
        self.assertIsNotNone(data['token'])

    def test_login_wrong_password(self):
        User.objects.create_user(
            email='login@example.com',
            password='Test@123',
            firstName='Login',
            lastName='User',
        )
        response = self.query('''
            mutation {
                loginUser(email: "login@example.com", password: "Wrong@123") {
                    success
                    message
                }
            }
        ''')
        content = json.loads(response.content)
        data = content['data']['loginUser']
        self.assertFalse(data['success'])


class AccountsQueryTest(GraphQLTestCase):
    """Tests for accounts GraphQL queries."""
    GRAPHQL_SCHEMA = schema

    def setUp(self):
        self.mentor = User.objects.create_user(
            email='mentor@example.com',
            password='Test@123',
            firstName='Test',
            lastName='Mentor',
            role='MENTOR',
            expertise='Python, Django',
        )

    def test_all_mentors(self):
        response = self.query('''
            query {
                allMentors {
                    firstName
                    lastName
                    role
                    expertise
                }
            }
        ''')
        content = json.loads(response.content)
        self.assertResponseNoErrors(response)
        mentors = content['data']['allMentors']
        self.assertEqual(len(mentors), 1)
        self.assertEqual(mentors[0]['role'], 'MENTOR')

    def test_mentor_search(self):
        response = self.query('''
            query {
                allMentors(search: "Python") {
                    firstName
                    expertise
                }
            }
        ''')
        content = json.loads(response.content)
        mentors = content['data']['allMentors']
        self.assertEqual(len(mentors), 1)
