"""GraphQL schema for accounts - types, queries, and mutations."""
import graphene
from graphene_django import DjangoObjectType
import graphql_jwt
from django.contrib.auth import get_user_model
from bson import ObjectId

User = get_user_model()


# --- Types ---

class UserType(DjangoObjectType):
    """GraphQL type for User model."""
    class Meta:
        model = User
        exclude = ('password',)
        # Convert ObjectId to string for GraphQL
        convert_choices_to_enum = False

    id = graphene.ID()
    
    def resolve_id(self, info):
        """Convert MongoDB ObjectId to string for GraphQL."""
        if hasattr(self, '_id') and self._id:
            return str(self._id)
        if hasattr(self, 'id') and self.id:
            return str(self.id)
        return None


# --- Input Types ---

class CreateUserInput(graphene.InputObjectType):
    first_name = graphene.String(required=True)
    last_name = graphene.String(required=True)
    email = graphene.String(required=True)
    password = graphene.String(required=True)
    address = graphene.String(default_value='')
    bio = graphene.String(default_value='')
    occupation = graphene.String(default_value='')
    expertise = graphene.String(default_value='')


# --- Mutations ---

class CreateUserAccount(graphene.Mutation):
    """Register a new user account."""
    class Arguments:
        input = CreateUserInput(required=True)

    user = graphene.Field(UserType)
    token = graphene.String()
    success = graphene.Boolean()
    message = graphene.String()

    def mutate(self, info, input):
        # Check if email already exists
        if User.objects.filter(email=input.email).exists():
            return CreateUserAccount(
                success=False,
                message='A user with this email already exists.',
                user=None,
                token=None
            )

        try:
            user = User.objects.create_user(
                email=input.email,
                password=input.password,
                firstName=input.first_name,
                lastName=input.last_name,
                address=input.get('address', ''),
                bio=input.get('bio', ''),
                occupation=input.get('occupation', ''),
                expertise=input.get('expertise', ''),
            )
            # Generate JWT token
            token = graphql_jwt.shortcuts.get_token(user)
            return CreateUserAccount(
                success=True,
                message='Account created successfully.',
                user=user,
                token=token
            )
        except Exception as e:
            return CreateUserAccount(
                success=False,
                message=str(e),
                user=None,
                token=None
            )


class LoginUser(graphene.Mutation):
    """Authenticate a user and return JWT token."""
    class Arguments:
        email = graphene.String(required=True)
        password = graphene.String(required=True)

    user = graphene.Field(UserType)
    token = graphene.String()
    success = graphene.Boolean()
    message = graphene.String()

    def mutate(self, info, email, password):
        try:
            user = User.objects.get(email=email)
        except User.DoesNotExist:
            return LoginUser(
                success=False,
                message='Invalid email or password.',
                user=None,
                token=None
            )

        if not user.check_password(password):
            return LoginUser(
                success=False,
                message='Invalid email or password.',
                user=None,
                token=None
            )

        token = graphql_jwt.shortcuts.get_token(user)
        return LoginUser(
            success=True,
            message='Login successful.',
            user=user,
            token=token
        )


class ChangeUserToMentor(graphene.Mutation):
    """Admin-only: promote a user to mentor role."""
    class Arguments:
        user_id = graphene.ID(required=True)

    user = graphene.Field(UserType)
    success = graphene.Boolean()
    message = graphene.String()

    def mutate(self, info, user_id):
        # Check authentication
        current_user = info.context.user
        if not current_user.is_authenticated:
            return ChangeUserToMentor(
                success=False,
                message='Authentication required.',
                user=None
            )

        # Check admin role
        if current_user.role != 'ADMIN':
            return ChangeUserToMentor(
                success=False,
                message='Only admins can change users to mentors.',
                user=None
            )

        try:
            try:
                user = User.objects.get(id=user_id)
            except (User.DoesNotExist, ValueError):
                oid = ObjectId(user_id)
                user = User.objects.get(_id=oid)
        except (User.DoesNotExist, ValueError):
            return ChangeUserToMentor(
                success=False,
                message='User not found.',
                user=None
            )

        if user.role == 'MENTOR':
            return ChangeUserToMentor(
                success=False,
                message='User is already a mentor.',
                user=user
            )

        user.role = 'MENTOR'
        user.save()
        return ChangeUserToMentor(
            success=True,
            message=f'{user.firstName} {user.lastName} is now a mentor.',
            user=user
        )


# --- Queries ---

class AccountsQuery(graphene.ObjectType):
    all_mentors = graphene.List(UserType, search=graphene.String())
    mentor_by_id = graphene.Field(UserType, mentor_id=graphene.ID(required=True))
    all_users = graphene.List(UserType)
    me = graphene.Field(UserType)

    def resolve_all_mentors(self, info, search=None):
        mentors = User.objects.filter(role='MENTOR')
        if search:
            from django.db.models import Q
            mentors = mentors.filter(
                Q(firstName__icontains=search) |
                Q(lastName__icontains=search) |
                Q(expertise__icontains=search) |
                Q(occupation__icontains=search)
            )
        return mentors

    def resolve_mentor_by_id(self, info, mentor_id):
        try:
            # Try to query by ID (handles both string IDs and ObjectIds)
            from bson import ObjectId
            try:
                # First try as string ID
                user = User.objects.get(id=mentor_id, role='MENTOR')
                return user
            except (User.DoesNotExist, ValueError):
                # If that fails, try converting to ObjectId
                try:
                    oid = ObjectId(mentor_id)
                    user = User.objects.get(_id=oid, role='MENTOR')
                    return user
                except:
                    return None
        except:
            return None

    def resolve_all_users(self, info):
        user = info.context.user
        if not user.is_authenticated or user.role != 'ADMIN':
            raise Exception('Only admins can view all users.')
        return User.objects.all().order_by('-createdAt')

    def resolve_me(self, info):
        user = info.context.user
        if not user.is_authenticated:
            return None
        return user


# --- Mutation Root ---

class AccountsMutation(graphene.ObjectType):
    create_user_account = CreateUserAccount.Field()
    login_user = LoginUser.Field()
    change_user_to_mentor = ChangeUserToMentor.Field()
    # JWT mutations
    verify_token = graphql_jwt.Verify.Field()
    refresh_token = graphql_jwt.Refresh.Field()
