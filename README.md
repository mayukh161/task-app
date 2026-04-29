# Task App

Full-stack authentication and task management application built with Spring Boot and React. The backend provides JWT-based authentication, role-aware access control, PostgreSQL persistence, and Redis-backed task caching. The frontend is a Vite + React app that handles registration, login, and personal task management.

## Overview

This project is split into two parts:

- `authAPI/` backend: Spring Boot REST API
- `authAPI/AuthAPI_Frontend/` frontend: React + Vite client

Users can register, log in, receive a JWT, and manage only their own tasks. Admin users can access a protected user listing endpoint.

## Features

- User registration and login with JWT authentication
- Password hashing with BCrypt
- Role-based authorization with `USER` and `ADMIN`
- Protected task CRUD endpoints
- Per-user task ownership enforcement
- Redis caching for the authenticated user's task list
- PostgreSQL persistence with Spring Data JPA
- Global validation and API error handling
- React frontend with protected routes and token persistence in `localStorage`

## Tech Stack

### Backend

- Java 17
- Spring Boot 4
- Spring Security
- Spring Data JPA
- Spring Validation
- PostgreSQL
- Redis
- JJWT
- Lombok

### Frontend

- React 19
- Vite
- React Router
- Axios

## Project Structure

```text
authAPI/
├─ src/main/java/org/social/authapi/
│  ├─ config/         # Security and Redis configuration
│  ├─ controller/     # Auth, task, and admin endpoints
│  ├─ dto/            # Request and response payloads
│  ├─ exception/      # Global exception handling
│  ├─ model/          # JPA entities and enums
│  ├─ repo/           # Spring Data repositories
│  ├─ security/       # JWT request filter
│  ├─ service/        # Business logic
│  └─ util/           # JWT and auth helpers
├─ src/main/resources/application.yaml
├─ docker-compose.yaml
└─ AuthAPI_Frontend/
   ├─ src/api/        # Axios API wrappers
   ├─ src/components/ # Login, register, dashboard
   └─ src/utils/      # Client auth helpers
```

## Backend Architecture

### Authentication flow

1. A user registers or logs in through `/api/auth`.
2. The backend validates input and checks credentials.
3. A JWT is generated with the user's name as subject and role as a claim.
4. The frontend stores the token in `localStorage`.
5. Each later API call sends `Authorization: Bearer <token>`.
6. `JwtFilter` validates the token and populates the Spring Security context.

### Authorization rules

- `/api/auth/**` is public
- `/api/tasks/**` requires `USER` or `ADMIN`
- `/api/admin/**` requires `ADMIN`

### Task ownership model

Task queries are always scoped to the currently authenticated user. Even if a valid task ID exists, users can only fetch, update, or delete tasks that belong to them.

### Caching

The task list returned by `GET /api/tasks` is cached in Redis per authenticated username. Task creation, update, and deletion evict that user's cached task list.

## Data Model

### User

- `id`: UUID
- `name`: unique username
- `email`: unique email
- `password`: BCrypt-hashed password
- `role`: `USER` or `ADMIN`
- `createdAt`: creation timestamp

### Task

- `id`: UUID
- `title`: required
- `description`: optional
- `status`: `TO_DO`, `IN_PROGRESS`, or `DONE`
- `user`: owning user
- `createdAt`: creation timestamp
- `updatedAt`: update timestamp

New tasks default to `TO_DO` if no status is provided.

## API Endpoints

### Auth

#### `POST /api/auth/register`

Registers a new user and returns a JWT.

Request:

```json
{
  "name": "mayukh",
  "email": "mayukh@example.com",
  "password": "secret123"
}
```

Response:

```json
{
  "token": "jwt-token",
  "name": "mayukh",
  "role": "USER"
}
```

#### `POST /api/auth/login`

Authenticates an existing user and returns a JWT.

Request:

```json
{
  "email": "mayukh@example.com",
  "password": "secret123"
}
```

### Tasks

All task routes require a bearer token.

#### `GET /api/tasks`

Returns all tasks for the authenticated user.

#### `GET /api/tasks/{id}`

Returns one task owned by the authenticated user.

#### `POST /api/tasks`

Creates a task.

Request:

```json
{
  "title": "Finish README",
  "description": "Document backend and frontend",
  "status": "IN_PROGRESS"
}
```

#### `PUT /api/tasks/{id}`

Updates a task owned by the authenticated user.

#### `DELETE /api/tasks/{id}`

Deletes a task owned by the authenticated user.

### Admin

#### `GET /api/admin/users`

Returns all users. This endpoint is restricted to `ADMIN`.

## Frontend Flow

The React app provides three screens:

- `Login`
- `Register`
- `Dashboard`

The dashboard allows authenticated users to:

- Create tasks
- View their own tasks
- Edit tasks
- Delete tasks
- See their assigned role
- Log out

`ProtectedRoute` redirects unauthenticated users to `/login`. Axios interceptors automatically attach the JWT and clear local auth state on `401 Unauthorized`.

## Local Development

### Prerequisites

- Java 17
- Maven
- Node.js and npm
- Docker Desktop

### Start infrastructure

From the backend root:

```bash
docker compose up -d
```

This starts:

- PostgreSQL on `localhost:5432`
- Redis on `localhost:6379`

### Run the backend

```bash
./mvnw spring-boot:run
```

On Windows:

```powershell
.\mvnw.cmd spring-boot:run
```

The backend runs on:

```text
http://localhost:8080
```

### Run the frontend

```bash
cd AuthAPI_Frontend
npm install
npm run dev
```

The frontend runs on:

```text
http://localhost:5173
```

## Configuration

Current application settings are defined in `src/main/resources/application.yaml`, including:

- PostgreSQL connection details
- Redis host and port
- JWT secret and expiration
- JPA schema update behavior

For production use, move secrets and credentials out of source control and into environment variables or a secrets manager.

## Validation and Error Handling

Validation is applied to request DTOs using Jakarta Validation.

Examples:

- register requires `name`, valid `email`, and password length of at least 6
- login requires `email` and `password`
- task creation requires `title`

Errors are standardized through `GlobalExceptionHandler`:

- validation errors return field-level messages
- service-level failures return an `error` message with the appropriate HTTP status