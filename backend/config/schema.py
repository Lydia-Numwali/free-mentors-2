"""Root GraphQL schema combining all app schemas."""
import graphene
from accounts.schema import AccountsQuery, AccountsMutation
from mentorship.schema import MentorshipQuery, MentorshipMutation


class Query(AccountsQuery, MentorshipQuery, graphene.ObjectType):
    """Root query combining all app queries."""
    pass


class Mutation(AccountsMutation, MentorshipMutation, graphene.ObjectType):
    """Root mutation combining all app mutations."""
    pass


schema = graphene.Schema(query=Query, mutation=Mutation)
