"""GraphQL schema for mentorship sessions and reviews."""
import graphene
from graphene_django import DjangoObjectType
from django.contrib.auth import get_user_model
from .models import MentorshipSession, Review
from bson import ObjectId

User = get_user_model()


# --- Types ---

class MentorshipSessionType(DjangoObjectType):
    """GraphQL type for MentorshipSession."""
    class Meta:
        model = MentorshipSession
        fields = '__all__'
        convert_choices_to_enum = False

    id = graphene.ID()

    def resolve_id(self, info):
        """Convert MongoDB ObjectId to string for GraphQL."""
        if hasattr(self, '_id') and self._id:
            return str(self._id)
        if hasattr(self, 'id') and self.id:
            return str(self.id)
        return None


class ReviewType(DjangoObjectType):
    """GraphQL type for Review."""
    class Meta:
        model = Review
        fields = '__all__'
        convert_choices_to_enum = False

    id = graphene.ID()

    def resolve_id(self, info):
        """Convert MongoDB ObjectId to string for GraphQL."""
        if hasattr(self, '_id') and self._id:
            return str(self._id)
        if hasattr(self, 'id') and self.id:
            return str(self.id)
        return None


# --- Mutations ---

class CreateMentorshipSessionRequest(graphene.Mutation):
    """Create a new mentorship session request."""
    class Arguments:
        mentor_id = graphene.ID(required=True)
        questions = graphene.String(required=True)

    session = graphene.Field(MentorshipSessionType)
    success = graphene.Boolean()
    message = graphene.String()

    def mutate(self, info, mentor_id, questions):
        current_user = info.context.user
        if not current_user.is_authenticated:
            return CreateMentorshipSessionRequest(
                success=False,
                message='Authentication required.',
                session=None
            )

        # Prevent self-mentoring
        if str(current_user.id) == str(mentor_id):
            return CreateMentorshipSessionRequest(
                success=False,
                message='You cannot request a mentorship session with yourself.',
                session=None
            )

        # Verify mentor exists and is actually a mentor
        try:
            try:
                mentor = User.objects.get(id=mentor_id)
            except (User.DoesNotExist, ValueError):
                oid = ObjectId(mentor_id)
                mentor = User.objects.get(_id=oid)
        except (User.DoesNotExist, ValueError):
            return CreateMentorshipSessionRequest(
                success=False,
                message='Mentor not found.',
                session=None
            )

        if mentor.role != 'MENTOR':
            return CreateMentorshipSessionRequest(
                success=False,
                message='The specified user is not a mentor.',
                session=None
            )

        if not questions.strip():
            return CreateMentorshipSessionRequest(
                success=False,
                message='Questions field cannot be empty.',
                session=None
            )

        session = MentorshipSession.objects.create(
            mentor=mentor,
            mentee=current_user,
            questions=questions,
            menteeEmail=current_user.email,
            status='PENDING'
        )

        return CreateMentorshipSessionRequest(
            success=True,
            message='Mentorship session request created successfully.',
            session=session
        )


class AcceptMentorshipSession(graphene.Mutation):
    """Mentor accepts a session request."""
    class Arguments:
        session_id = graphene.ID(required=True)

    session = graphene.Field(MentorshipSessionType)
    success = graphene.Boolean()
    message = graphene.String()

    def mutate(self, info, session_id):
        current_user = info.context.user
        if not current_user.is_authenticated:
            return AcceptMentorshipSession(
                success=False, message='Authentication required.', session=None
            )

        try:
            try:
                session = MentorshipSession.objects.get(id=session_id)
            except (MentorshipSession.DoesNotExist, ValueError):
                oid = ObjectId(session_id)
                session = MentorshipSession.objects.get(_id=oid)
        except (MentorshipSession.DoesNotExist, ValueError):
            return AcceptMentorshipSession(
                success=False, message='Session not found.', session=None
            )

        # Only the mentor of the session can accept
        if session.mentor.id != current_user.id:
            return AcceptMentorshipSession(
                success=False,
                message='Only the assigned mentor can accept this session.',
                session=None
            )

        if session.status != 'PENDING':
            return AcceptMentorshipSession(
                success=False,
                message=f'Session is already {session.status.lower()}.',
                session=session
            )

        session.status = 'ACCEPTED'
        session.save()
        return AcceptMentorshipSession(
            success=True,
            message='Session accepted successfully.',
            session=session
        )


class RejectMentorshipSession(graphene.Mutation):
    """Mentor rejects a session request."""
    class Arguments:
        session_id = graphene.ID(required=True)

    session = graphene.Field(MentorshipSessionType)
    success = graphene.Boolean()
    message = graphene.String()

    def mutate(self, info, session_id):
        current_user = info.context.user
        if not current_user.is_authenticated:
            return RejectMentorshipSession(
                success=False, message='Authentication required.', session=None
            )

        try:
            try:
                session = MentorshipSession.objects.get(id=session_id)
            except (MentorshipSession.DoesNotExist, ValueError):
                oid = ObjectId(session_id)
                session = MentorshipSession.objects.get(_id=oid)
        except (MentorshipSession.DoesNotExist, ValueError):
            return RejectMentorshipSession(
                success=False, message='Session not found.', session=None
            )

        if session.mentor.id != current_user.id:
            return RejectMentorshipSession(
                success=False,
                message='Only the assigned mentor can reject this session.',
                session=None
            )

        if session.status != 'PENDING':
            return RejectMentorshipSession(
                success=False,
                message=f'Session is already {session.status.lower()}.',
                session=session
            )

        session.status = 'REJECTED'
        session.save()
        return RejectMentorshipSession(
            success=True,
            message='Session rejected.',
            session=session
        )


class CreateReview(graphene.Mutation):
    """Create a review for a mentor."""
    class Arguments:
        mentor_id = graphene.ID(required=True)
        rating = graphene.Int(required=True)
        comment = graphene.String(required=True)

    review = graphene.Field(ReviewType)
    success = graphene.Boolean()
    message = graphene.String()

    def mutate(self, info, mentor_id, rating, comment):
        current_user = info.context.user
        if not current_user.is_authenticated:
            return CreateReview(
                success=False, message='Authentication required.', review=None
            )

        if rating < 1 or rating > 5:
            return CreateReview(
                success=False, message='Rating must be between 1 and 5.', review=None
            )

        try:
            try:
                mentor = User.objects.get(id=mentor_id, role='MENTOR')
            except (User.DoesNotExist, ValueError):
                oid = ObjectId(mentor_id)
                mentor = User.objects.get(_id=oid, role='MENTOR')
        except (User.DoesNotExist, ValueError):
            return CreateReview(
                success=False, message='Mentor not found.', review=None
            )

        if str(current_user.id) == str(mentor_id):
            return CreateReview(
                success=False, message='You cannot review yourself.', review=None
            )

        review = Review.objects.create(
            mentor=mentor,
            mentee=current_user,
            rating=rating,
            comment=comment,
        )

        return CreateReview(
            success=True,
            message='Review submitted successfully.',
            review=review
        )


class HideReview(graphene.Mutation):
    """Admin-only: hide an inappropriate review."""
    class Arguments:
        review_id = graphene.ID(required=True)

    review = graphene.Field(ReviewType)
    success = graphene.Boolean()
    message = graphene.String()

    def mutate(self, info, review_id):
        current_user = info.context.user
        if not current_user.is_authenticated:
            return HideReview(
                success=False, message='Authentication required.', review=None
            )

        if current_user.role != 'ADMIN':
            return HideReview(
                success=False,
                message='Only admins can hide reviews.',
                review=None
            )

        try:
            try:
                review = Review.objects.get(id=review_id)
            except (Review.DoesNotExist, ValueError):
                oid = ObjectId(review_id)
                review = Review.objects.get(_id=oid)
        except (Review.DoesNotExist, ValueError):
            return HideReview(
                success=False, message='Review not found.', review=None
            )

        review.isHidden = not review.isHidden
        review.save()
        status = 'hidden' if review.isHidden else 'visible'
        return HideReview(
            success=True,
            message=f'Review is now {status}.',
            review=review
        )


# --- Queries ---

class MentorshipQuery(graphene.ObjectType):
    my_mentorship_sessions = graphene.List(MentorshipSessionType)
    mentor_session_requests = graphene.List(MentorshipSessionType)
    mentor_reviews = graphene.List(
        ReviewType,
        mentor_id=graphene.ID(required=True)
    )

    def resolve_my_mentorship_sessions(self, info):
        user = info.context.user
        if not user.is_authenticated:
            raise Exception('Authentication required.')
        return MentorshipSession.objects.filter(mentee=user)

    def resolve_mentor_session_requests(self, info):
        user = info.context.user
        if not user.is_authenticated:
            raise Exception('Authentication required.')
        if user.role not in ('MENTOR', 'ADMIN'):
            raise Exception('Only mentors can view session requests.')
        return MentorshipSession.objects.filter(mentor=user)

    def resolve_mentor_reviews(self, info, mentor_id):
        return Review.objects.filter(mentor_id=mentor_id, isHidden=False)


# --- Mutation Root ---

class MentorshipMutation(graphene.ObjectType):
    create_mentorship_session_request = CreateMentorshipSessionRequest.Field()
    accept_mentorship_session = AcceptMentorshipSession.Field()
    reject_mentorship_session = RejectMentorshipSession.Field()
    create_review = CreateReview.Field()
    hide_review = HideReview.Field()
