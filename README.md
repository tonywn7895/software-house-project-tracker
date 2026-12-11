# Software House Project Tracker

A Kanban-style project and task tracker for software teams, built with **TypeScript, Bun, Elysia, Prisma, and React**.

Initially started with Express.js (kept in `old-backend/` for comparison) and rewritten using Bun + Elysia.

- **Live Demo:** https://software-house-project-tracker.intern7895.workers.dev/
- **API Docs (Swagger):** https://project-tracker-api-jw6s.onrender.com/swagger
- **Demo Account:** Click **Demo Login** on the login page to try the board right away.

## Features

- User authentication (Register, Login, Demo Login) with JWT and password hashing
- Create, edit, and delete projects with progress tracking
- Kanban board with 4 columns (`TODO`, `IN_PROGRESS`, `TESTING`, `DONE`)
- Drag-and-drop task cards between columns
- Task priorities, tags, search, and priority filter
- Auto-generated API docs via Swagger (`/swagger`) and API tests (`bun test`)

## Tech Stack

- **Backend:** TypeScript, Bun, Elysia, Prisma ORM, PostgreSQL (Neon)
- **Frontend:** React, TypeScript, Tailwind CSS
- **Deploy:** Render (Docker), Cloudflare Workers

## Folders

- `backend/` — Bun + Elysia REST API and Prisma schema
- `frontend/` — React Kanban UI
- `docs/` — Initial API and database design notes
- `old-backend/` — Earlier Express.js version

## Run Locally

### Backend
```bash
cd backend
cp .env.example .env
# Set DATABASE_URL and JWT_SECRET in .env

bun install
bun run db:push
bun run db:seed
bun run dev
```
Backend runs at `http://localhost:3000` (Swagger at `/swagger`).

### Frontend
```bash
cd frontend
bun install
bun run dev
```
Frontend runs at `http://localhost:5173`.

### Tests
```bash
cd backend
bun run typecheck
bun test
```
