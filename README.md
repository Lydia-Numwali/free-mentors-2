# Free Mentors

A social initiative platform where accomplished professionals become role models for young people by offering free mentorship sessions.

## Tech Stack

| Layer      | Technology                             |
|------------|----------------------------------------|
| Frontend   | React 18, Material UI 5, Redux Toolkit |
| Backend    | Django 4.2, Graphene-Django (GraphQL)  |
| Database   | MongoDB (via Djongo)                   |
| Auth       | JWT (django-graphql-jwt)               |
| Container  | Docker & Docker Compose                |

## Project Structure

```
free-mentors/
├── backend/           # Django + GraphQL API
│   ├── accounts/      # User model, auth mutations/queries
│   ├── mentorship/    # Session & Review models, mutations/queries
│   ├── config/        # Django settings, URLs, root schema
│   └── seed/          # Database seeding command
├── frontend/          # React + MUI application
│   ├── src/
│   │   ├── components/  # Reusable UI components
│   │   ├── pages/       # Page components
│   │   ├── layouts/     # Public & Dashboard layouts
│   │   ├── store/       # Redux Toolkit slices
│   │   └── graphql/     # Apollo client, queries, mutations
│   └── ...
├── docker-compose.yml
└── .env.example
```

## Quick Start

### Prerequisites
- Python 3.11+
- Node.js 20+
- MongoDB running locally (or use Docker)

### 1. Backend Setup

```bash
cd backend

# Create virtual environment
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Seed the database
python manage.py seed_data

# Start the server
python manage.py runserver
```

Backend runs at: http://localhost:8000  
GraphQL Playground: http://localhost:8000/graphql/

### 2. Frontend Setup

```bash
cd frontend

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend runs at: http://localhost:3000

### 3. Docker Setup (Alternative)

```bash
# Copy environment file
cp .env.example .env

# Build and start all services
docker-compose up --build

# Seed the database (in another terminal)
docker exec -it free-mentors-backend python manage.py migrate
docker exec -it free-mentors-backend python manage.py seed_data
```

| Service  | URL                     |
|----------|-------------------------|
| Frontend | http://localhost:3000    |
| Backend  | http://localhost:8000    |
| GraphQL  | http://localhost:8000/graphql/ |
| MongoDB  | localhost:27017         |

## Seed Data Credentials

| Role   | Email                     | Password   |
|--------|---------------------------|------------|
| Admin  | admin@freementors.com     | Admin@123  |
| Mentor | jane.smith@example.com    | Mentor@123 |
| Mentor | alex.johnson@example.com  | Mentor@123 |
| Mentor | sarah.williams@example.com| Mentor@123 |
| Mentor | michael.chen@example.com  | Mentor@123 |
| Mentor | emily.brown@example.com   | Mentor@123 |
| User   | john.doe@example.com      | User@123   |
| User   | maria.garcia@example.com  | User@123   |
| User   | david.wilson@example.com  | User@123   |

## GraphQL API

### Mutations
- `createUserAccount(input)` — Register new user
- `loginUser(email, password)` — Authenticate user
- `changeUserToMentor(userId)` — Admin: promote user
- `createMentorshipSessionRequest(mentorId, questions)` — Request session
- `acceptMentorshipSession(sessionId)` — Mentor: accept
- `rejectMentorshipSession(sessionId)` — Mentor: reject
- `createReview(mentorId, rating, comment)` — Review mentor
- `hideReview(reviewId)` — Admin: toggle review visibility

### Queries
- `allMentors(search)` — List mentors with optional search
- `mentorById(mentorId)` — Get mentor profile
- `myMentorshipSessions` — User's session requests
- `mentorSessionRequests` — Mentor's incoming requests
- `allUsers` — Admin: all users
- `mentorReviews(mentorId)` — Mentor's reviews
- `me` — Current user profile

## Running Tests

```bash
# Backend tests
cd backend
python manage.py test

# Frontend tests
cd frontend
npm test
```

## Environment Variables

See `.env.example` for all configuration options.

## License

This project is for educational purposes.
