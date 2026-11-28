# 🔥 HabitHub – Habit Tracker with Streaks

A MERN stack capstone project. Users define daily/weekly habits, check them off every day, and track their **current streak**, **longest streak** and **weekly / monthly completion reports**. Admins get an overview of all user activity.

- **Backend:** Node.js, Express, MongoDB (Mongoose), dotenv, bcrypt, jsonwebtoken (+ cors)
- **Frontend:** React (Vite), react-router-dom, Fetch API, Context API
- **User roles:** `user`, `admin`
- **Collections:** `User`, `Habit`, `CheckIn`

## Features

| Feature | Where |
|---|---|
| Registration, login, JWT access + refresh token flow (with rotation) | `controllers/authController.js` |
| Habit CRUD with frequency (`daily`/`weekly`) and target | `controllers/habitController.js` |
| Daily check-in with duplicate prevention (**unique compound index** on `habit + date`) | `models/CheckIn.js` |
| Current and longest streak calculation | `utils/streak.js` |
| Weekly and monthly completion report using **aggregation pipeline** | `controllers/reportController.js` |
| Admin view of overall user activity (aggregation + **RBAC**) | `controllers/adminController.js` |
| Centralised error handling with proper HTTP status codes | `middleware/errorHandler.js` |
| Protected + admin-only React routes, Context API auth state | `frontend/src/components`, `context/AuthContext.jsx` |

## Folder structure

```
habithub/
├── backend/
│   ├── config/         db.js
│   ├── models/         User.js, Habit.js, CheckIn.js
│   ├── controllers/    auth, habit, checkin, report, admin
│   ├── routes/         auth, habit, checkin, report, admin
│   ├── middleware/     authMiddleware.js (JWT), roleMiddleware.js (RBAC), errorHandler.js
│   ├── utils/          streak.js, dates.js, tokens.js, ApiError.js, asyncHandler.js
│   ├── scripts/        seedAdmin.js, streakTest.js
│   ├── app.js, server.js
│   └── .env.example
├── frontend/
│   └── src/            api.js, App.jsx, context/, components/, pages/
├── docs/               ER_DIAGRAM.png / .svg, HabitHub.postman_collection.json
└── README.md
```

## Setup (local)

**Prerequisites:** Node.js 18+, MongoDB running locally (or a MongoDB Atlas connection string).

### 1. Backend

```bash
cd backend
npm install
cp .env.example .env      # then edit the values (see table below)
npm run seed:admin        # creates the admin user from .env
npm run dev               # http://localhost:5000
```

### 2. Frontend

```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```

In development, Vite proxies `/api` to `http://localhost:5000`, so no frontend `.env` is needed.

### Environment variables (`backend/.env`)

| Variable | Description | Example |
|---|---|---|
| `PORT` | Server port | `5000` |
| `MONGO_URI` | MongoDB connection string | `mongodb://127.0.0.1:27017/habithub` |
| `JWT_ACCESS_SECRET` | Secret for access tokens | long random string |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens (different from above) | long random string |
| `ACCESS_TOKEN_EXPIRES` | Access token lifetime | `15m` |
| `REFRESH_TOKEN_EXPIRES` | Refresh token lifetime | `7d` |
| `CLIENT_URL` | Allowed frontend origin(s) for CORS, comma separated | `http://localhost:5173` |
| `TZ_OFFSET_MINUTES` | Timezone used to decide "today" (IST = 330) | `330` |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Used by `npm run seed:admin` | `admin@habithub.com` |

`frontend/.env` (only for deployment): `VITE_API_URL=https://<your-backend>/api`

> `.env` is listed in `.gitignore` and must never be committed.

## How streaks work

Every check-in stores only the **day** (UTC midnight), never the time. The unique index `{ habit: 1, date: 1 }` guarantees one check-in per habit per day (a second attempt returns `409 Conflict`).

- **Daily habit** – consecutive days. *Current streak* is the run of consecutive days ending **today or yesterday** (so the streak stays alive until the day is over). *Longest streak* is the longest consecutive run in the whole history.
- **Weekly habit** (e.g. 3 times a week) – a week (Monday–Sunday) counts only if its check-ins ≥ `target`. The streak is the number of consecutive weeks where the target was met.
- A daily habit always has `target = 7` (every day); a weekly habit has `target` between 1 and 7. `target` is the goal **per week**, which the reports scale to the report period.

Run the unit tests for this logic (no database required): `cd backend && npm run test:streak`

## Aggregation pipelines

1. **Report (weekly = last 7 days, monthly = last 30 days)** – `Habit.aggregate`: `$match` (user's active habits) → `$lookup` with sub-pipeline (`$match` date range + `$count` check-ins) → `$addFields` (completed, expected = `ceil(target × days / 7)`, `completionPercent`) → `$project` → `$sort`. A second pipeline on `CheckIn` uses `$match` → `$group` by date → `$sort` for the day-wise chart.
2. **Admin activity** – `User.aggregate`: two `$lookup`s (habit count, check-in count + last check-in date via `$group`) → `$project` → `$sort`.

## API documentation

Base URL: `http://localhost:5000/api`. Protected routes need the header `Authorization: Bearer <accessToken>`.

All error responses look like: `{ "success": false, "message": "..." }`.

### Auth

| Method | Endpoint | Auth | Body | Description |
|---|---|---|---|---|
| POST | `/auth/register` | – | `name, email, password` | Create account (role is always `user`). Returns `user, accessToken, refreshToken` |
| POST | `/auth/login` | – | `email, password` | Login. Returns `user, accessToken, refreshToken` |
| POST | `/auth/refresh` | – | `refreshToken` | Returns a new access token **and** a new refresh token (rotation) |
| POST | `/auth/logout` | – | `refreshToken` | Invalidates the refresh token on the server |
| GET | `/auth/me` | User | – | Current user |

### Habits (User)

| Method | Endpoint | Body | Description |
|---|---|---|---|
| GET | `/habits` | – | All habits of the user with `currentStreak`, `longestStreak`, `totalCheckIns`, `checkedToday` |
| POST | `/habits` | `title, description?, frequency?, target?` | Create habit |
| GET | `/habits/:id` | – | One habit |
| PUT | `/habits/:id` | any of `title, description, frequency, target, isActive` | Update habit |
| DELETE | `/habits/:id` | – | Delete habit and its check-ins |
| GET | `/habits/:id/checkins` | – | All check-in dates of a habit |
| GET | `/habits/:id/streak` | – | `currentStreak`, `longestStreak` |

### Check-ins (User)

| Method | Endpoint | Body | Description |
|---|---|---|---|
| POST | `/checkins` | `habitId, date?` (`YYYY-MM-DD`, default today) | Check in. `409` if already checked in that day, `400` for a future date |
| GET | `/checkins/today` | – | Today's check-ins |
| DELETE | `/checkins/:id` | – | Undo a check-in |

### Reports (User)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/reports/weekly` | Last 7 days: per-habit completion %, overall %, day-wise counts |
| GET | `/reports/monthly` | Last 30 days: same structure |

### Admin (role = admin)

| Method | Endpoint | Description |
|---|---|---|
| GET | `/admin/activity` | Totals + per-user habits count, check-ins count, last check-in. `403` for non-admins |

### HTTP status codes used

`200` OK · `201` Created · `400` validation / bad input · `401` missing or invalid token · `403` role not allowed · `404` not found · `409` duplicate (email or check-in) · `500` server error

## Testing with Postman

Import `docs/HabitHub.postman_collection.json`. Run **Register** (or **Login**) first – the access and refresh tokens are saved into collection variables automatically. Create a habit to set `habitId`, then run the other requests. Requests marked "(… expected)" demonstrate the error cases (401, 403, 409, 400).

## Database schema

See `docs/ER_DIAGRAM.png` (and `.svg`).

- **User:** `name, email (unique), password (bcrypt hash), role, refreshTokenHash`
- **Habit:** `user → User, title, description, frequency, target, isActive`
- **CheckIn:** `habit → Habit, user → User, date` — unique index on `(habit, date)`

## Deployment

- **Database:** MongoDB Atlas (free tier) – put the connection string in `MONGO_URI`.
- **Backend (Render / Railway):** root directory `backend`, build `npm install`, start `npm start`. Set all variables from the table above; set `CLIENT_URL` to the deployed frontend URL.
- **Frontend (Vercel / Netlify):** root directory `frontend`, build `npm run build`, output `dist`. Set `VITE_API_URL=https://<backend-url>/api`. `vercel.json` already contains the rewrite needed for React Router.
- Run `npm run seed:admin` once against the production database (e.g. from your own machine with the production `MONGO_URI`) to create the admin user.

## Live Demo

- **Frontend (Vercel):** https://habithub-six.vercel.app
- **Frontend (Render):** https://habithub-frontend.onrender.com
- **Backend API (Render):** https://habithub-backend-7v4d.onrender.com/api
- **Postman collection:** `docs/HabitHub.postman_collection.json`
- **ER diagram:** `docs/ER_DIAGRAM.png`

> Backend free tier par hai, isliye inactivity ke baad pehli request 30-60 second le sakti hai.

## Screenshots

### Title / Login
![Title](docs/screenshots/02-title.png.png)

### Dashboard
![Dashboard](docs/screenshots/03-dashboard.png.png)
![Dashboard 2](docs/screenshots/04-dashboard.png.png)

### Admin Panel
![Admin](docs/screenshots/06-admin.png.png)

## Deliverables checklist

- [x] GitHub repository with README (setup, environment variables, API documentation)
- [x] Postman collection
- [x] Database schema / ER diagram
- [x] Deployed frontend and backend links
- [x] Screenshots
