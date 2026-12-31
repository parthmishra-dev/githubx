# GitHubX

AI-powered developer collaboration platform built with React, Node.js, Express.js and MongoDB, with Google Gemini API integration.

GitHubX brings the core collaboration workflow — repositories, pull requests, issues and project boards — together with real-time updates and AI assistance in a single full-stack application.

## Features

- **Repositories** — create and browse repositories and explore project code.
- **Pull requests** — open, review and discuss proposed changes before they are merged.
- **Issues** — track bugs, tasks and feature requests with discussion threads.
- **Project boards** — organise work visually and move tasks through their stages.
- **AI assistance with Google Gemini** — AI-powered help integrated into the developer workflow.
- **Real-time updates** — live notifications and collaboration updates powered by Socket.IO.
- **Authentication** — secure sign-up and login with JWT-based auth and hashed passwords.
- **API documentation** — interactive Swagger/OpenAPI documentation for the backend API.
- **Docker support** — containerised setup for running the application consistently across environments.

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
| DevOps | Docker |

## Project Structure

```text
githubx/
├── frontend/   # React (Vite) application
├── backend/    # Node.js / Express API
└── DEPLOYMENT.md
```

## Prerequisites

- Node.js 18 or later and npm
- A MongoDB database (local MongoDB or a MongoDB Atlas cluster)
- A Google Gemini API key for the AI features

## Setup

### 1. Clone the repository

```bash
git clone https://github.com/parthmishra-dev/githubx.git
cd githubx
```

### 2. Configure and run the backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env` and replace every placeholder value (see [Environment Variables](#environment-variables) below), then install dependencies and start the server:

```bash
npm install
npm run dev
```

The backend runs on `http://localhost:5000` by default. For a production-style start, use `npm start`.

### 3. Configure and run the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on `http://localhost:5173` by default. If the backend is not running on `http://localhost:5000`, set `VITE_API_URL` in `frontend/.env` to the backend URL, for example:

```bash
VITE_API_URL=http://localhost:5000
```

## Environment Variables

Backend variables live in `backend/.env`. Copy [`backend/.env.example`](backend/.env.example) to `backend/.env` and fill in your own values — never commit your real `.env` file or any secrets.

| Variable | Description | Example |
| --- | --- | --- |
| `PORT` | Port the backend server listens on | `5000` |
| `NODE_ENV` | Runtime environment (`development` or `production`) | `development` |
| `MONGODB_URI` | MongoDB connection string (local or Atlas) | `mongodb://localhost:27017/githubx` |
| `JWT_SECRET_KEY` | Secret used to sign JWT auth tokens — use a long random string | `replace-with-a-long-random-secret` |
| `GEMINI_API_KEY` | Google Gemini API key for AI features | `replace-with-your-gemini-api-key` |
| `CLIENT_URL` | Frontend origin allowed by CORS (comma-separated for multiple origins) | `http://localhost:5173` |
| `FRONTEND_URL` | Public frontend URL used in links sent by the backend | `http://localhost:5173` |

Frontend variables live in `frontend/.env`:

| Variable | Description | Example |
| --- | --- | --- |
| `VITE_API_URL` | Base URL of the backend API | `http://localhost:5000` |

## Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for deployment guidance, including Docker-based setup.

## Author

Parth Mishra — https://github.com/parthmishra-dev


## Screenshots

![GitHubX sign-in](docs/screenshots/Screenshot_2026-12-31_172449.png)

![GitHubX screenshot 2](docs/screenshots/Screenshot_2026-12-31_172543.png)

![GitHubX screenshot 3](docs/screenshots/Screenshot_2026-12-31_172633.png)

![GitHubX screenshot 4](docs/screenshots/Screenshot_2026-12-31_172737.png)

![GitHubX screenshot 5](docs/screenshots/Screenshot_2026-12-31_172804.png)

![GitHubX screenshot 6](docs/screenshots/Screenshot_2026-12-31_172834.png)
