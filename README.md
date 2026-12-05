# User Management (Spring Boot + MySQL)

A simple CRUD application to add, view, edit and delete users.

**Stack:** Java 17, Spring Boot 3, Spring Data JPA, MySQL, HTML/CSS/JavaScript (no framework).

## Features

- Add a user (name, email, phone number)
- View all users in a table
- Edit and update a user
- Delete a user (with confirmation)
- Validation on both client (JavaScript) and server (Bean Validation)
- Duplicate email check (returns `409 Conflict`)
- REST API with proper status codes and JSON error messages

## Project structure

```
src/main/java/com/example/usermanagement
├── controller/   UserController          REST endpoints
├── service/      UserService             business logic
├── repository/   UserRepository          Spring Data JPA
├── model/        User                    entity + validation rules
└── exception/    GlobalExceptionHandler  consistent JSON errors
src/main/resources
├── application.properties
└── static/       index.html, style.css, app.js   (frontend)
database/schema.sql                       optional manual schema
```

## Prerequisites

- JDK 17+
- Maven 3.8+ (or use your IDE)
- MySQL 8+ running locally

## Setup and run

1. Clone the repository.
2. Make sure MySQL is running. The database `user_management` is created automatically.
3. Set your MySQL credentials (defaults are `root` / `root`):

   ```bash
   # Linux / macOS
   export DB_USERNAME=root
   export DB_PASSWORD=your_password

   # Windows (PowerShell)
   $env:DB_USERNAME="root"
   $env:DB_PASSWORD="your_password"
   ```

   Or edit `src/main/resources/application.properties` directly.
4. Start the app:

   ```bash
   mvn spring-boot:run
   ```
5. Open **http://localhost:8080** in your browser.

The `users` table is created automatically by Hibernate on first run.
If you prefer to create it yourself, use `database/schema.sql`.

## REST API

| Method | Endpoint           | Description       | Success |
|--------|--------------------|-------------------|---------|
| GET    | `/api/users`       | List all users    | 200     |
| GET    | `/api/users/{id}`  | Get one user      | 200     |
| POST   | `/api/users`       | Create a user     | 201     |
| PUT    | `/api/users/{id}`  | Update a user     | 200     |
| DELETE | `/api/users/{id}`  | Delete a user     | 204     |

Request body for POST / PUT:

```json
{
  "name": "Asha Patil",
  "email": "asha@example.com",
  "phone": "9876543210"
}
```

Error responses:

- `400` validation failed, with per-field messages in `errors`
- `404` user not found
- `409` email already exists

Example:

```bash
curl -X POST http://localhost:8080/api/users \
  -H "Content-Type: application/json" \
  -d '{"name":"Asha Patil","email":"asha@example.com","phone":"9876543210"}'
```

## Validation rules

| Field | Rule |
|-------|------|
| Name  | Required, 2 to 100 characters |
| Email | Required, valid format, unique |
| Phone | Required, 10 to 13 digits (optional leading `+`) |
