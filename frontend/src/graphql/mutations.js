import { gql } from '@apollo/client';

export const CREATE_USER_ACCOUNT = gql`
  mutation CreateUserAccount($input: CreateUserInput!) {
    createUserAccount(input: $input) {
      success
      message
      token
      user {
        id
        firstName
        lastName
        email
        role
      }
    }
  }
`;

export const LOGIN_USER = gql`
  mutation LoginUser($email: String!, $password: String!) {
    loginUser(email: $email, password: $password) {
      success
      message
      token
      user {
        id
        firstName
        lastName
        email
        role
        bio
        occupation
        expertise
        address
      }
    }
  }
`;

export const CHANGE_USER_TO_MENTOR = gql`
  mutation ChangeUserToMentor($userId: ID!) {
    changeUserToMentor(userId: $userId) {
      success
      message
      user {
        id
        firstName
        lastName
        role
      }
    }
  }
`;

export const CREATE_MENTORSHIP_SESSION = gql`
  mutation CreateMentorshipSession($mentorId: ID!, $questions: String!, $sessionDate: String!, $sessionTime: String!) {
    createMentorshipSessionRequest(mentorId: $mentorId, questions: $questions, sessionDate: $sessionDate, sessionTime: $sessionTime) {
      success
      message
      session {
        id
        questions
        sessionDate
        sessionTime
        status
        mentor {
          id
          firstName
          lastName
        }
      }
    }
  }
`;

export const ACCEPT_SESSION = gql`
  mutation AcceptSession($sessionId: ID!) {
    acceptMentorshipSession(sessionId: $sessionId) {
      success
      message
      session {
        id
        status
      }
    }
  }
`;

export const REJECT_SESSION = gql`
  mutation RejectSession($sessionId: ID!) {
    rejectMentorshipSession(sessionId: $sessionId) {
      success
      message
      session {
        id
        status
      }
    }
  }
`;

export const CREATE_REVIEW = gql`
  mutation CreateReview($mentorId: ID!, $rating: Int!, $comment: String!) {
    createReview(mentorId: $mentorId, rating: $rating, comment: $comment) {
      success
      message
      review {
        id
        rating
        comment
        createdAt
      }
    }
  }
`;

export const HIDE_REVIEW = gql`
  mutation HideReview($reviewId: ID!) {
    hideReview(reviewId: $reviewId) {
      success
      message
      review {
        id
        isHidden
      }
    }
  }
`;
