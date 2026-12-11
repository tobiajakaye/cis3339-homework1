# CIS 3339 Homework 1 – Student Management System

A full-stack Student Management System built with a **Vue 3 (Composition API)** frontend, **Vue Router**, **Pinia**, an **Express 5** REST API, and **MongoDB** (via Mongoose).

Features: add, search, view and delete students; add, list and delete courses; enroll students in courses; view each course's roster. Duplicate students, courses and enrollments are rejected, and deleting a student or course also deletes its enrollments.

---

## Required Software

| Software | Version |
| --- | --- |
| Node.js (includes npm) | 18 or newer (20+ recommended) |
| MongoDB Community Edition | 6.0 or newer, running locally on port 27017 |
| A modern web browser | Chrome, Edge, Firefox or Safari |

## Environment Variables

The real `.env` file is committed in the **project root**. It holds only local settings and contains no credentials.

```env
MONGODB_URI=mongodb://127.0.0.1:27017/cis3339_homework1
PORT=3000
```

| Variable | Purpose |
| --- | --- |
| `MONGODB_URI` | Connection string for the local MongoDB database. The database does not need to exist yet. |
| `PORT` | Port for the Express server (default `3000`). |

## 1. Start MongoDB Community Edition

MongoDB must be running before you start the app. Use the command for your operating system:

- **Windows (installed as a service):** it usually starts automatically. Otherwise, open an Administrator command prompt and run `net start MongoDB`.
- **macOS (Homebrew):** `brew services start mongodb-community`
- **Linux (systemd):** `sudo systemctl start mongod`
- **Any OS (manual):** `mongod --dbpath <path-to-an-empty-data-folder>`

You do **not** need to create the database, collections, or indexes, or run any seed or migration script. The server creates the `students`, `courses`, and `enrollments` collections and their indexes on startup.

## 2. Install, Build and Run

Run these commands from the **project root**:

```bash
npm install      # installs root, backend/ and frontend/ dependencies
npm run build    # compiles the Vue app into frontend/dist
npm start        # starts Express, which serves the API and the built app
```

Then open **http://localhost:3000** in your browser.

If MongoDB is not running yet, the server still starts, retries the database connection every 5 seconds, and shows a "database unavailable" message in the app until it connects.

### Development mode (optional)

Use two terminals for hot reload:

```bash
npm run dev:backend    # Express API on http://localhost:3000
npm run dev:frontend   # Vite dev server on http://localhost:5173 (proxies /api to port 3000)
```

---

## Project Structure

```
.
├── .env                      # committed local MongoDB config (no secrets)
├── package.json              # root scripts: install / build / start
├── backend/
│   ├── server.js             # Express app: API + serves frontend/dist + SPA fallback
│   ├── config/db.js          # Mongoose connection (with retry) + collection/index creation
│   ├── middleware/errors.js  # 503/400/404/409/500 JSON error handling
│   ├── models/               # Student, Course, Enrollment schemas
│   └── routes/               # students, courses, enrollments REST routes
└── frontend/
    ├── vite.config.js
    └── src/
        ├── main.js           # createApp + Pinia + Router
        ├── App.vue
        ├── router/           # Vue Router (history mode)
        ├── stores/           # Pinia stores: students, courses, enrollments, notifications
        ├── api/              # fetch-based API client
        ├── components/       # reusable UI components (forms, tables, cards, toasts)
        ├── views/            # StudentsView, CoursesView, EnrollmentsView, NotFoundView
        └── utils/validators.js
```

## REST API

All responses are JSON. Errors use the form `{ "error": "message" }`.

| Method | Endpoint | Description | Success | Errors |
| --- | --- | --- | --- | --- |
| GET | `/api/health` | Server and database status | 200 | — |
| GET | `/api/students?q=term` | List students, or search by name (partial) or exact ID | 200 | 503 |
| POST | `/api/students` | Add a student `{ name, studentId, phone, zip }` | 201 | 400, 409 |
| DELETE | `/api/students/:studentId` | Delete a student and their enrollments | 200 | 404 |
| GET | `/api/courses` | List courses | 200 | 503 |
| POST | `/api/courses` | Add a course `{ courseId, name }` | 201 | 400, 409 |
| DELETE | `/api/courses/:courseId` | Delete a course and its enrollments | 200 | 404 |
| GET | `/api/courses/:courseId/students` | Roster for a course | 200 | 404 |
| GET | `/api/enrollments` | List all enrollments | 200 | 503 |
| POST | `/api/enrollments` | Enroll `{ studentId, courseId }` | 201 | 400, 404, 409 |

## Data Model and Integrity

- **Student:** `name`, `studentId` (unique index), `phone`, `zip`. All are required and validated.
- **Course:** `courseId` (unique index; normalized, so `cis  3339` is stored as `CIS 3339`) and `name`.
- **Enrollment:** `student` and `course` are ObjectId references, with a **unique compound index** on `{ student, course }`.
- An enrollment is created only after the server confirms that both the student and the course exist.
- Deleting a student or a course also runs `Enrollment.deleteMany(...)` for that record.
- Duplicate records are rejected with HTTP 409, both by an explicit check and by the unique indexes.
