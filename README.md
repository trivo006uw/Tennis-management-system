Tennis Tournament Management System

Backend CI

A full-stack web app for running tennis tournaments. Organizers create and manage events through a role-protected REST API, and anyone can browse them in a React frontend.

Stack: Node.js, Express 5, PostgreSQL, React 19, Vite, Tailwind CSS, Jest, Supertest, GitHub Actions

<!-- Add a screenshot: save it as docs/screenshot.png, then uncomment the next line. ![Tournament list page](docs/screenshot.png) -->
Features

Working now

Account registration and login, with bcrypt password hashing and JWTs that expire after 2 hours
Three roles: player, organizer and admin
Tournament create, read, update and delete, with ownership checks: organizers can change only their own tournaments, and admins can change any
Input validation with specific 400, 401, 403, 404 and 409 responses
Duplicate tournaments blocked by a database index on title, location and start date
Player profile endpoints
React pages for registration, login, the tournament list and tournament details

Planned

Authentication on the player endpoints
Tournament registration and organizer approval
Match scheduling, court assignment and score entry
Bracket generation
Organizer pages in the frontend

The database already has tables for registrations, matches, courts and scores. Their endpoints are not built yet.

Architecture
text
React frontend
      |  fetch + Bearer token
      v
Routes        URL mapping, authentication and role middleware
Controllers   HTTP requests, responses and status codes
Services      validation, ownership and business rules
Repositories  parameterized SQL
      |
      v
PostgreSQL

Each layer has one job, so business rules stay separate from both HTTP handling and SQL. Uniqueness, foreign keys and date order are also enforced in PostgreSQL, so bad data is rejected even if application code misses it.

Getting started
Requirements
Node.js 22
PostgreSQL 17 or later
1. Clone the repository and create the database
bash
git clone https://github.com/trivo006uw/Tennis-management-system.git
cd Tennis-management-system

createdb tennis_db
psql -d tennis_db -f backend/db/schema.sql

If your PostgreSQL user is not your system username, add -U <user> to both database commands.

2. Start the backend
bash
cd backend
npm ci
cp .env.example .env

Edit .env with your database user and password, and set JWT_SECRET to a long random string. Then run:

bash
npm run dev

The API runs at http://localhost:5000.

On macOS, AirPlay Receiver may already use port 5000. If so, set PORT=3000 in backend/.env and VITE_API_URL=http://localhost:3000 in frontend/.env.

3. Start the frontend

In a second terminal, from the project root:

bash
cd frontend
npm ci
cp .env.example .env
npm run dev

Open http://localhost:5173.

4. Create an organizer

New accounts are always players. To create tournaments locally, register an account and then change its role:

bash
psql -d tennis_db -c "UPDATE users SET role = 'organizer' WHERE email = 'you@example.com';"

Log in again afterward, because the role is stored in the token.

API

Send the token from login as Authorization: Bearer <token>.

Method	Endpoint	Access	Description
POST	/users/register	Public	Create a player account
POST	/users/login	Public	Log in and receive a token
GET	/users/me	Logged in	Get the current user
GET	/tournaments	Public	List tournaments
GET	/tournaments/:id	Public	Get one tournament
POST	/tournaments	Organizer, admin	Create a tournament
PATCH	/tournaments/:id	Owner, admin	Update a tournament
DELETE	/tournaments/:id	Owner, admin	Delete a tournament
GET	/players	Public	List player profiles
GET	/players/:id	Public	Get one player profile
POST	/players	Public (auth planned)	Create a profile for a user
PATCH	/players/:id	Public (auth planned)	Update a player's rating
DELETE	/players/:id	Public (auth planned)	Delete a player profile

Example:

bash
curl -X POST http://localhost:5000/tournaments \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{
    "title": "Seattle Summer Open",
    "location": "Seattle, WA",
    "start_date": "2027-07-10T09:00:00",
    "end_date": "2027-07-12T18:00:00",
    "max_players": 32
  }'
Testing

The backend has 50 automated tests, mostly integration tests that send requests through Express to a real PostgreSQL database. They cover registration, login, tournament CRUD, validation, roles and ownership.

From the project root:

bash
createdb tennis_test
psql -d tennis_test -f backend/db/schema.sql

cd backend
cp .env.example .env.test

In .env.test, set DB_NAME=tennis_test and fill in the other values. Then run:

bash
npm test

The test suite refuses to run against any database not named tennis_test, which protects development data. GitHub Actions runs the same tests on every push and pull request.

Project structure
text
backend/
  config/        database connection
  db/            PostgreSQL schema
  src/           routes, controllers, services, repositories, middleware
  tests/         Jest and Supertest tests, with data factories
frontend/
  src/           pages, components, auth context, API helper
docs/            design notes
Author

Tri Vo: GitHub | LinkedIn
