# Courses API

A REST API for a small courses platform, built with **Node.js**, **Express 5** and **MongoDB** (Mongoose). It covers user registration and login with JWT, role-based permissions (admin / instructor / student), avatar upload, and full CRUD for courses.

## Features

- **Authentication** with JWT access tokens (1 hour lifetime)
- **Role-based authorization**: `ADMIN`, `INSTRUCTOR`, `STUDENT`
- **User registration** with an optional avatar upload (images only, stored in `uploads/`)
- **Course CRUD** with pagination
- **Request validation** with express-validator
- **Centralised error handling** with consistent JSON error responses
- **Environment-based configuration** (no credentials in the code base)

## Tech stack

| Layer | Technology |
|---|---|
| Runtime | Node.js 18+ |
| Framework | Express 5 |
| Database | MongoDB with Mongoose 8 |
| Auth | jsonwebtoken + bcryptjs |
| Validation | express-validator |
| File upload | multer |
| Config | dotenv |

## Requirements

- Node.js 18 or newer
- npm 9 or newer
- A MongoDB database (local MongoDB or a free MongoDB Atlas cluster)

## Getting started

```bash
git clone https://github.com/MohmedFahmy/courses.git
cd courses
npm install
```

### 1. Create your environment file

```bash
cp .env.example .env
```

Then fill in the values in `.env`:

| Variable | Required | Description |
|---|---|---|
| `PORT` | No | Port the server listens on. Defaults to `3000`. |
| `MONGODB_URL` | Yes | MongoDB connection string, e.g. `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/<db>` |
| `JWT_SECRET` | Yes | Secret used to sign access tokens. Use a long random string (32+ characters). |

`.env` is listed in `.gitignore`. Never commit it, and never commit real connection strings or secrets.

### 2. Run the server

```bash
npm run dev     # nodemon, restarts on file changes
npm start       # plain node
```

The API is then available at `http://localhost:3000`. Uploaded avatars are served from `http://localhost:3000/uploads/<file-name>`.

## API overview

Base path: `/api`. All responses are JSON.

Protected routes expect the access token in the header:

```
Authorization: Bearer <token>
```

### Users

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/users/register` | Public | Register a new user. Always creates a `STUDENT`. |
| POST | `/api/users/login` | Public | Log in and receive an access token. |
| GET | `/api/users` | Any signed-in user | List users (passwords are never included). |

`POST /api/users/register` expects `multipart/form-data` with the fields `firstName`, `lastName`, `email`, `password` and an optional `avatar` image file.

Example:

```bash
curl -X POST http://localhost:3000/api/users/register \
  -F "firstName=Mohamed" \
  -F "lastName=Fahmy" \
  -F "email=mohamed@example.com" \
  -F "password=StrongPass1" \
  -F "avatar=@avatar.png"
```

```json
{
  "status": "Success",
  "message": "User registered successfully",
  "data": {
    "user": {
      "_id": "6740f0c1a1b2c3d4e5f60001",
      "firstName": "Mohamed",
      "lastName": "Fahmy",
      "email": "mohamed@example.com",
      "role": "STUDENT",
      "avatar": "user-1732370000000.png",
      "token": "<jwt>"
    }
  }
}
```

`POST /api/users/login` expects JSON:

```json
{ "email": "mohamed@example.com", "password": "StrongPass1" }
```

It answers with the same message for an unknown email and a wrong password (`401`), so the endpoint cannot be used to discover which emails are registered.

### Courses

| Method | Endpoint | Access | Description |
|---|---|---|---|
| GET | `/api/courses` | Public | List courses. Query: `page` (default 1), `limit` (default 10). |
| GET | `/api/courses/:id` | Public | Get one course by id. |
| POST | `/api/courses` | `INSTRUCTOR` | Create a course. Requires `title` (3+ characters) and a numeric `price`. |
| PATCH | `/api/courses/:id` | `INSTRUCTOR`, `ADMIN` | Update a course. Send only the fields you want to change. |
| DELETE | `/api/courses/:id` | `INSTRUCTOR`, `ADMIN` | Delete a course. |

Example:

```bash
curl -X POST http://localhost:3000/api/courses \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"title":"Node.js Basics","price":100}'
```

## Roles

Registration always creates a `STUDENT`. Promotion to `INSTRUCTOR` or `ADMIN` is a deliberate administrative step: update the `role` field of the user document in the database.

| Role | Can do |
|---|---|
| `STUDENT` | Read courses, read the user list |
| `INSTRUCTOR` | Everything a student can, plus create, update and delete courses |
| `ADMIN` | Everything an instructor can, minus course creation |

## Error responses

Errors use the HTTP status code plus a JSON body:

```json
{ "status": "Failed", "msg": "Invalid email or password" }
```

| Status | Meaning |
|---|---|
| 400 | Validation failed or a required field is missing |
| 401 | Missing, invalid or expired token, or wrong credentials |
| 403 | The token is valid but the role is not allowed |
| 404 | Route or resource not found |
| 409 | Email already registered |
| 500 | Unexpected server error |

## Project structure

```
courses/
├── controller/
│   ├── course_controllers/     # add, get, update and delete courses
│   └── user_controllers/       # register, login, list users
├── middlewares/
│   ├── allowedTo.js            # role check
│   ├── async_wrapper.js        # forwards async errors to the error handler
│   ├── validation_schema.js    # express-validator rules
│   └── verfiyToken.js          # JWT verification
├── models/                     # Mongoose schemas (User, Course)
├── routes/                     # Express routers
├── uploads/                    # uploaded avatars (served statically)
├── utils/                      # JWT helper, error helper, roles, status texts
├── .env.example
├── index.js                    # app entry point
└── package.json
```

## Security notes

- Credentials live only in `.env`, which is ignored by git. `.env.example` lists the variable names with no values.
- Passwords are stored as bcrypt hashes and are never returned by the API.
- Login returns one identical error for an unknown email and a wrong password.
- Every course mutation is behind a token and a role check.
- If a secret was ever committed, removing the file is not enough: rotate the MongoDB password and the JWT secret, because the old values stay in the git history.

## License

ISC
