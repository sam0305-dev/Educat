# EduCat – Full‑Stack E‑learning App

A modern MERN application where teachers create courses, upload content, add quizzes, and students learn, track progress, take quizzes, and earn certificates.



## Features

- Role-based auth for Admin, Teacher, Student
- Create courses; upload files, videos, audio; add notes and YouTube links
- Search YouTube and add results directly
- Manage quizzes with pass percentage and questions
- Take quiz; instant scoring; certificates on pass
- Track content views and course progress
- Clean, responsive dark/light UI with modals (no browser prompts)

## Tech Stack

- Client: React 18, React Router 6, Vite, axios, react-icons
- Server: Node.js, Express, MongoDB (Mongoose), JWT, Multer, CORS, dotenv

## Quick Start

1. Prerequisites

- Node 18+
- MongoDB running locally (mongodb://127.0.0.1:27017)

2. Clone and install

```bash
git clone <repo-url>
cd sam

# client
cd client
npm install

# server
cd ../server
npm install
```

3. Environment

Create `server/.env` with at least:

```env
MONGO_URI=mongodb://127.0.0.1:27017/educat
JWT_SECRET=dev_secret_change_me
CLIENT_URL=http://localhost:5173
PORT=5000
YOUTUBE_API_KEY="API KEY"
```

4. Run in development

In two terminals:

```bash
# Terminal 1
cd server
npm run dev

# Terminal 2
cd client
npm run dev
```

Open the client at `http://localhost:5173`.

## Default Admin

On server boot, a default admin is ensured:

- Email: `admin@elearn.local`
- Password: `asdfghj`

This is for local development only. Change or remove in `server/src/utils/createAdmin.js` for production.

## Project Structure

```
sam/
  client/               # React app (Vite)
    src/
      pages/            # Home, Courses, CourseDetail, Quiz, Auth
      components/
      lib/api.js        # axios instance with /api baseURL
      styles.css        # Global styles and modal UI
  server/               # Express API
    src/
      models/           # User, Course, Quiz, etc.
      controllers/      # auth, course, quiz, review
      routes/           # /api/* routers
      utils/createAdmin.js
    server.js           # App entry
    uploads/            # Uploaded assets
```

## Key API Endpoints

- Auth: `POST /api/auth/login`, `POST /api/auth/register`
- Courses: `GET /api/courses/:id`, `POST /api/courses/:id/contents`
- Uploads: `POST /api/upload/file` (Multer), static at `/uploads/*`
- YouTube: `GET /api/youtube/search?q=...`
- Quiz:
  - `GET /api/quiz/:courseId` – get quiz for course
  - `POST /api/quiz/:courseId` – upsert quiz (teacher/admin)
  - `POST /api/quiz/:courseId/submit` – submit answers (student)
- Reviews: `GET/POST /api/reviews/:courseId`

## Development Notes

- Client axios base URL is `/api` and credentials are enabled. Ensure the browser points to `http://localhost:5173`.
- CORS is configured from `CLIENT_URL` and `http://localhost:3000` in `server/server.js`.
- The client implements custom modals for notes, YouTube, and quiz questions (replacing `prompt`).
- Quiz management prevents saving with zero questions and clamps pass percentage to 1..100.

## Build & Production

Client:

```bash
cd client
npm run build
```

Server:

```bash
cd server
npm start
```

You can serve the built client separately (e.g., a static host) and configure `CLIENT_URL` accordingly.



