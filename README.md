# EventHive – Event & Ticket Booking Platform API

EventHive is a RESTful API for managing events and ticket bookings. It provides secure authentication, role-based authorization, event management, ticket booking, booking history, and cancellation functionality for attendees and organizers.

## Live API

**Base URL:** https://eventhive-api-ebon.vercel.app/api/v1

**Deployment:** Vercel

## Features

- User registration and login with JWT authentication
- Secure password hashing using bcrypt
- Role-based authorization (Attendee and Organizer)
- Create, retrieve, update, and delete events
- Search events by title and description
- View event details with organizer information
- Book event tickets with seat availability validation
- Prevent organizers from booking their own events
- View personal booking history
- Cancel bookings and restore available seats
- Prevent unauthorized booking cancellation
- PostgreSQL database with parameterized SQL queries
- Transaction-based booking and cancellation operations
- Consistent JSON response and error handling

## Technologies Used

- Node.js
- Express.js
- TypeScript
- PostgreSQL
- JWT (jsonwebtoken)
- bcryptjs
- pg (node-postgres)
- dotenv
- Vercel

## Project Structure

```text
eventhive-api/
├── src/
│   ├── config/
│   │   └── db.ts
│   ├── errors/
│   │   └── AppError.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   └── errorHandler.ts
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── auth.controller.ts
│   │   │   ├── auth.route.ts
│   │   │   ├── auth.service.ts
│   │   │   └── auth.interface.ts
│   │   ├── event/
│   │   │   ├── event.controller.ts
│   │   │   ├── event.route.ts
│   │   │   ├── event.service.ts
│   │   │   └── events.interface.ts
│   │   └── booking/
│   │       ├── booking.controller.ts
│   │       ├── booking.route.ts
│   │       ├── booking.service.ts
│   │       └── booking.interface.ts
│   ├── app.ts
│   └── server.ts
├── .env.example
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

## Installation and Setup

### 1. Clone the repository

```bash
git clone YOUR_GITHUB_REPOSITORY_URL
cd eventhive-api
```

Replace `YOUR_GITHUB_REPOSITORY_URL` with your actual GitHub repository URL.

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root using `.env.example` as a reference.

```env
PORT=5000
DATABASE_URL=your_postgresql_connection_string
JWT_SECRET=your_jwt_secret
JWT_EXPIRES_IN=1d
```

**Important:** Never commit your actual `.env` file or expose your database credentials and JWT secret.

### 4. Run the development server

```bash
npm run dev
```

The local API will run at:

```text
http://localhost:5000/api/v1
```

### 5. Build the project

```bash
npm run build
```

## API Documentation

All endpoints use the following base path:

```text
/api/v1
```

### Authentication Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/auth/signup` | Register a new user | Public |
| POST | `/auth/login` | Login and receive JWT | Public |

### Event Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/events` | Create a new event | Organizer |
| GET | `/events` | Retrieve all events | Public |
| GET | `/events?search=keyword` | Search events | Public |
| GET | `/events/:id` | Retrieve event details | Public |
| PATCH | `/events/:id` | Update an event | Organizer (Owner) |
| DELETE | `/events/:id` | Delete an event | Organizer (Owner) |

### Booking Endpoints

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | `/bookings` | Book event tickets | Authenticated |
| GET | `/bookings` | Retrieve personal booking history | Authenticated |
| PATCH | `/bookings/:id/cancel` | Cancel a booking | Booking Owner |

## Authentication and Authorization

EventHive uses JSON Web Tokens (JWT) for authentication.

After successful login, the API returns an access token. Include the token in the Authorization header when accessing protected endpoints.

```text
Authorization: Bearer YOUR_ACCESS_TOKEN
```

### User Roles

**Attendee**
- Browse and search public events
- View event details
- Book available event tickets
- View personal booking history
- Cancel personal bookings

**Organizer**
- Create events
- Update own events
- Delete own events
- View public events
- Cannot book their own events

## Booking Rules

- Only authenticated users can book tickets.
- Users cannot book events that have already passed.
- Ticket quantity must be greater than zero.
- Bookings cannot exceed available seats.
- Organizers cannot book their own events.
- Total booking price is calculated automatically.
- Available seats decrease after successful booking.
- Only the booking owner can cancel a booking.
- A cancelled booking cannot be cancelled again.
- Available seats are restored after successful cancellation.
- Bookings cannot be cancelled after the event has passed.

## Database

The application uses PostgreSQL as its relational database.

It contains three main tables:

### Users
Stores user information, including:
- id
- name
- email
- password
- role
- created_at
- updated_at

### Events
Stores event information, including:
- id
- title
- description
- category
- date
- location
- total_seats
- available_seats
- price
- organizer_id
- created_at
- updated_at

### Bookings
Stores ticket booking information, including:
- id
- event_id
- attendee_id
- tickets_booked
- total_price
- status
- created_at
- updated_at

Database tables are initialized automatically by the application.

## Error Handling

The API returns consistent JSON responses for successful operations and errors.

### Success Response Example

```json
{
  "success": true,
  "message": "Event retrieved successfully!",
  "data": {}
}
```

### Error Response Example

```json
{
  "success": false,
  "message": "You are not authorized!"
}
```

### HTTP Status Codes

| Status Code | Description |
|---|---|
| 200 | Request successful |
| 201 | Resource created successfully |
| 400 | Bad request |
| 401 | Unauthorized – Authentication required |
| 403 | Forbidden – Insufficient permission |
| 404 | Resource not found |
| 409 | Conflict |
| 500 | Internal server error |

## Deployment

The EventHive API is deployed on Vercel and uses a PostgreSQL database.

**Live API URL:**

https://eventhive-api-ebon.vercel.app/api/v1

## Author

**Fatima Khatun**

GitHub: https://github.com/fatimakhatungit

Portfolio: https://fatima-nexus-mu.vercel.app/ 

## License

This project is developed for educational purposes as part of the Programming Hero Next Level Software Development with AI Engineering course.

## 🎤 Technical Interview Video

I have recorded the technical interview video for Assignment 2.

**Interview Video Link:** [Watch Interview Video](https://drive.google.com/file/d/1V5-9Aw_CpCxukfcbjXsL_cY5F4vC7Njf/view?usp=sharing)

**Topics Covered:**
1. JWT Authentication Flow: How do JSON Web Tokens work for stateless authentication, and how do you securely verify them in Express middleware?

**Interview Video Link:** [Watch Interview Video](https://drive.google.com/file/d/1Y55Qdtt1zf1zjUT9jn9EIrABfJIawHLn/view?usp=sharing)

2. Role-Based Authorization: Explain how you implement role-based access control (RBAC) middleware to restrict event creation to organizer accounts versus attendee accounts.