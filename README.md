# EventHive – Event & Ticket Booking Platform API

EventHive is a RESTful API for managing events and ticket bookings. It supports attendee and organizer roles, secure authentication, event management, booking management, and booking cancellation.

## Features

- User registration and login with JWT authentication
- Role-based authorization (Attendee and Organizer)
- Create, retrieve, update, and delete events
- Search events by title and description
- Book event tickets with seat availability validation
- View personal booking history
- Cancel bookings and restore available seats
- PostgreSQL database with parameterized SQL queries
- Password hashing using bcrypt

## Technologies Used

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- JWT (jsonwebtoken)
- bcryptjs

## Project Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd eventhive-api
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root and configure:

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
```

### 4. Run the development server

```bash
npm run dev
```

### 5. Build the project

```bash
npm run build
```

## API Endpoints

Base URL: `/api/v1`

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/signup` | Register a user |
| POST | `/auth/login` | Login a user |

### Events

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/events` | Create an event | Organizer |
| GET | `/events` | Get all events | Public |
| GET | `/events/:id` | Get event details | Public |
| PATCH | `/events/:id` | Update an event | Organizer (Owner) |
| DELETE | `/events/:id` | Delete an event | Organizer (Owner) |

### Bookings

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/bookings` | Book event tickets | Authenticated |
| GET | `/bookings` | Get personal bookings | Authenticated |
| PATCH | `/bookings/:id/cancel` | Cancel a booking | Booking Owner |

## User Roles

### Attendee
- Browse and search events
- Book available event tickets
- View personal booking history
- Cancel personal bookings

### Organizer
- Create and manage own events
- View public event details
- Cannot book own events

## Database

The application uses PostgreSQL with three main tables:

- `users`
- `events`
- `bookings`

Database tables are initialized automatically by the application.

## Error Handling

The API provides consistent JSON responses and appropriate HTTP status codes, including:

`200`, `201`, `400`, `401`, `403`, `404`, `409`, and `500`.

## Environment Variables

See `.env` for the required environment variable names.

## Author

Fatima Khatun

## License

This project is developed for educational purposes.