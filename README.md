# UniLearn — University Educational Platform

A full-stack College/University Learning Management System built with React + TypeScript (frontend) and Node.js + Express (backend), backed by PostgreSQL.

---

## Features

| Module | Details |
|--------|---------|
| **Auth** | JWT login/register, roles: student · teacher · admin |
| **Courses** | Create, browse, enroll, lessons with progress tracking |
| **Quizzes** | MCQ, True/False, Multi-select, Short Answer — auto-graded |
| **Assignments** | File, text, URL, Canva & Padlet submission types; teacher grading panel |
| **Analytics** | GPA calculator, grade trend charts, per-course analytics, progress distribution |
| **Tools** | Canva SDK embed, Kahoot game links, Padlet board embeds |
| **Image Processing** | Upload → Sharp resize/compress → WebP + thumbnail |
| **dbt Warehouse** | Analytics data pipeline (separate dbt project) |

---

## Tech Stack

```
frontend/    React 18 + TypeScript + Recharts + React Router v6
backend/     Node.js + Express + PostgreSQL (pg) + JWT + Sharp
db/          PostgreSQL 15+ schema (schema.sql)
integrations/ Canva OAuth, Kahoot API, Padlet embed
ml-models/   (future) Personalised learning recommendations
```

---

## Quick Start

### 1. Database setup

```bash
psql -U postgres
CREATE DATABASE edu_platform;
\c edu_platform
\i db/schema.sql
```

### 2. Backend

```bash
cd backend
npm install
cp .env.example .env          # fill in DB_PASSWORD and JWT_SECRET
npm run dev                    # runs on http://localhost:5000
```

### 3. Frontend

```bash
cd frontend
npm install
cp .env.example .env
npm start                      # runs on http://localhost:3000
```

---

## Project Structure

```
educational-platform/
├── backend/
│   ├── server.js              # Express app entry
│   ├── middleware/
│   │   └── auth.js            # JWT authenticate + authorize + role guards
│   ├── models/
│   │   └── db.js              # PostgreSQL pool
│   └── routes/
│       ├── auth.js            # POST /register, /login, GET /me
│       ├── courses.js         # CRUD courses, lessons, enroll, progress
│       ├── quizzes.js         # Quizzes, questions, submit (auto-grade)
│       ├── assignments.js     # Create, submit, grade assignments
│       ├── analytics.js       # Dashboard stats, grade history, GPA
│       ├── images.js          # Sharp image upload + process
│       └── integrations.js    # Canva, Kahoot, Padlet embeds
│
├── frontend/src/
│   ├── App.tsx                # Router + AuthProvider
│   ├── App.css                # Global design system (navy + gold)
│   ├── hooks/
│   │   └── useAuth.tsx        # Auth context + login/register/logout
│   ├── services/
│   │   └── api.ts             # Axios instance + all API methods
│   ├── types/
│   │   └── index.ts           # All TypeScript interfaces
│   ├── components/
│   │   └── layout/
│   │       └── AppLayout.tsx  # Sidebar + topbar shell
│   └── pages/
│       ├── LoginPage.tsx
│       ├── RegisterPage.tsx
│       ├── DashboardPage.tsx  # Role-aware stats + recent activity
│       ├── CoursesPage.tsx    # Browse, enroll, create courses
│       ├── CourseDetailPage.tsx # Lessons, quizzes, embedded tools
│       ├── QuizPage.tsx       # Timed quiz with question navigator
│       ├── AssignmentsPage.tsx # Submit + grade assignments
│       ├── AnalyticsPage.tsx  # GPA panel + Recharts grade trends
│       ├── ToolsPage.tsx      # Canva / Kahoot / Padlet + image upload
│       └── ProfilePage.tsx
│
└── db/
    └── schema.sql             # Full PostgreSQL schema with indexes
```

---

## API Endpoints

### Auth
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET  | `/api/auth/me` | Authenticated |
| PUT  | `/api/auth/profile` | Authenticated |

### Courses
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/courses` | Authenticated |
| GET | `/api/courses/my` | Authenticated |
| GET | `/api/courses/:id` | Authenticated |
| POST | `/api/courses` | Teacher/Admin |
| POST | `/api/courses/:id/enroll` | Student |
| POST | `/api/courses/:id/lessons` | Teacher/Admin |
| POST | `/api/courses/:id/lessons/:lessonId/complete` | Student |

### Quizzes
| Method | Endpoint | Access |
|--------|----------|--------|
| GET | `/api/quizzes/course/:courseId` | Authenticated |
| GET | `/api/quizzes/:id` | Authenticated |
| POST | `/api/quizzes` | Teacher/Admin |
| POST | `/api/quizzes/:id/questions` | Teacher/Admin |
| POST | `/api/quizzes/:id/submit` | Student |
| GET | `/api/quizzes/:id/results` | Teacher/Admin |

### Integrations
| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/integrations/canva/embed` | Authenticated |
| POST | `/api/integrations/kahoot/embed` | Teacher/Admin |
| POST | `/api/integrations/padlet/embed` | Authenticated |
| GET | `/api/integrations/course/:courseId` | Authenticated |

---

## Roles & Permissions

| Feature | Student | Teacher | Admin |
|---------|---------|---------|-------|
| Browse courses | ✓ | ✓ | ✓ |
| Enroll in course | ✓ | — | — |
| Create course | — | ✓ | ✓ |
| Add lessons | — | ✓ | ✓ |
| Take quiz | ✓ | — | — |
| Create quiz | — | ✓ | ✓ |
| Submit assignment | ✓ | — | — |
| Grade submissions | — | ✓ | ✓ |
| View analytics | Own | Own courses | All |
| Upload images | ✓ | ✓ | ✓ |
| Embed tools | — | ✓ | ✓ |

---

## Environment Variables

See `backend/.env.example` and `frontend/.env.example`.

Key variables:
- `JWT_SECRET` — minimum 32 characters, keep secret
- `DB_PASSWORD` — PostgreSQL password
- `CANVA_CLIENT_ID` / `CANVA_CLIENT_SECRET` — from https://www.canva.com/developers

---

## dbt Warehouse

The `dbt-warehouse/` directory contains dbt models for analytics:
- `stg_enrollments` — staging enrollment data
- `fct_student_performance` — aggregated quiz + assignment scores
- `dim_courses` — course dimension table

Run with: `cd dbt-warehouse && dbt run`

---

## Extending the Platform

- **ML Models** — the `ml-models/` directory is ready for a personalised course recommender (e.g. collaborative filtering on enrollment + grade data).
- **WebSockets** — add `socket.io` to `server.js` for real-time quiz sessions (Kahoot-style live competition).
- **File uploads** — extend `images.js` to support PDFs and videos using `multer` + cloud storage (S3/Cloudflare R2).
- **Notifications** — add a `notifications` table and `/api/notifications` route for assignment due reminders.
