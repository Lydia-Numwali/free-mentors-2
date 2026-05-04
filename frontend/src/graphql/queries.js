import { gql } from '@apollo/client';

export const GET_ALL_MENTORS = gql`
  query GetAllMentors($search: String) {
    allMentors(search: $search) {
      id
      firstName
      lastName
      email
      bio
      occupation
      expertise
      address
    }
  }
`;

export const GET_MENTOR_BY_ID = gql`
  query GetMentorById($mentorId: ID!) {
    mentorById(mentorId: $mentorId) {
      id
      firstName
      lastName
      email
      bio
      occupation
      expertise
      address
    }
  }
`;

export const GET_MY_SESSIONS = gql`
  query GetMyMentorshipSessions {
    myMentorshipSessions {
      id
      questions
      menteeEmail
      sessionDate
      sessionTime
      status
      createdAt
      mentor {
        id
        firstName
        lastName
        email
        occupation
        expertise
      }
      mentee {
        id
        firstName
        lastName
        email
      }
    }
  }
`;

export const GET_MENTOR_SESSION_REQUESTS = gql`
  query GetMentorSessionRequests {
    mentorSessionRequests {
      id
      questions
      menteeEmail
      sessionDate
      sessionTime
      status
      createdAt
      mentor {
        id
        firstName
        lastName
      }
      mentee {
        id
        firstName
        lastName
        email
        occupation
      }
    }
  }
`;

export const GET_ALL_USERS = gql`
  query GetAllUsers {
    allUsers {
      id
      firstName
      lastName
      email
      role
      occupation
      expertise
      createdAt
    }
  }
`;

export const GET_MENTOR_REVIEWS = gql`
  query GetMentorReviews($mentorId: ID!) {
    mentorReviews(mentorId: $mentorId) {
      id
      rating
      comment
      isHidden
      createdAt
      mentee {
        id
        firstName
        lastName
      }
    }
  }
`;

export const GET_ME = gql`
  query GetMe {
    me {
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
`;
