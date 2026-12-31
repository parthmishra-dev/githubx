# GitHubX

![CI](https://github.com/parthmishra-dev/githubx/actions/workflows/ci.yml/badge.svg)

![GitHubX dashboard](docs/screenshots/dashboard.png)

AI-powered developer collaboration platform built with React, Node.js, Express.js and MongoDB, with Google Gemini API integration. GitHubX brings repositories, pull requests, issues and project boards together with real-time updates and AI assistance in a single full-stack application.

> Live demo: not deployed yet — running it needs MongoDB and a Gemini API key, so no public demo link is claimed. See setup below / DEPLOYMENT.md.

## Features

- **Repositories** — create and browse repositories and explore project code.
- **Pull requests** — open, review and discuss proposed changes before they are merged.
- **Issues** — track bugs, tasks and feature requests with discussion threads.
- **Project boards** — organise work visually and move tasks through their stages.
- **AI assistance with Google Gemini** — AI-powered help in the developer workflow.
- **Real-time updates** — live notifications and collaboration updates powered by Socket.IO (see `backend/src/config/socket.js` and `backend/src/middlewares/socketAuth.js`).
- **Authentication** — sign-up and login with JWT-based auth and hashed passwords (see `backend/src/middlewares/auth.js`, which verifies JWTs with `jsonwebtoken`).
- **API documentation** — Swagger/OpenAPI via `swagger-ui-express` / `swagger-jsdoc` in the backend.
- **Docker support** — containerised setup with Docker Compose.

## Tech Stack

| Layer | Technologies |
| --- | --- |
| Frontend | React, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB (Mongoose) |
| Real-time | Socket.IO |
| AI | Google Gemini API |
| Auth | JWT, bcrypt |
| API docs | Swagger / OpenAPI |
| DevOps | Docker, GitHub Actions CI |

## Architecture

```text
React (Vite) frontend  ->  Express REST API + Socket.IO server  ->  MongoDB (Mongoose)
                                  |-> JWT auth middleware / socket auth
                                  |-> Google Gemini API (AI assistance)
                                  |-> Swagger UI (API docs)
```

## Project Structure

```text
githubx/
├── frontend/          # React + Vite client
├── backend/           # Node.js + Express API, Socket.IO, Swagger
├── docs/screenshots/  # README screenshots
├── docker-compose.yml
└── DEPLOYMENT.md
```

## Getting Started

Prerequisites: Node.js, npm, MongoDB (local or Atlas), and a Google Gemini API key for AI features.

```bash
git clone https://github.com/parthmishra-dev/githubx.git
cd githubx
# Backend
cd backend && npm install
# create backend/.env with your MongoDB URI, JWT secret and Gemini API key (never commit it)
npm run dev
# Frontend (new terminal)
cd ../frontend && npm install && npm run dev
```

Or with Docker Compose from the repo root: `docker compose up --build` (environment variables still required — see DEPLOYMENT.md).

## Author

Parth Mishra — https://github.com/parthmishra-dev
