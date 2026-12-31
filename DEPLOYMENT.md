# 🚀 Deployment Guide: GitHubX (MERN)

This document provides step-by-step instructions for deploying the GitHubX application to production. GitHubX is an AI-powered developer collaboration platform built with React, Node.js, Express, MongoDB and Gemini.

---

## 1. Prerequisites

- [ ] **MongoDB Atlas:** Create a cluster and get your connection string.
- [ ] **GitHub Repo:** Host your code on GitHub.
- [ ] **Vercel/Netlify:** Account for frontend deployment.
- [ ] **Render/Railway:** Account for backend deployment.
- [ ] **Gemini API key:** For the AI features (`GEMINI_API_KEY`).

---

## 2. Backend Deployment (Render/Railway)

### Steps:

1. Connect your GitHub repository to **Render** or **Railway**.
2. Select the `backend` directory as the root.
3. Set the **Build Command:** `npm install`
4. Set the **Start Command:** `npm start` (runs `node server.js start`, as defined in `backend/package.json`)
5. Add the following **Environment Variables** (see `backend/.env.example`):
   - `PORT`: `5000` locally, or leave it to the platform in production.
   - `NODE_ENV`: `production`
   - `MONGODB_URI`: Your MongoDB Atlas connection string.
   - `JWT_SECRET_KEY`: A strong random string.
   - `GEMINI_API_KEY`: Your Google Gemini API key.
   - `CLIENT_URL`: The URL where your frontend will be hosted (e.g., `https://githubx-client.vercel.app`).
   - `FRONTEND_URL`: The same frontend origin, used for links/redirects back to the client.

---

## 3. Frontend Deployment (Vercel/Netlify)

### Steps:

1. Connect your GitHub repository.
2. Select the `frontend` directory as the root.
3. Set the **Build Command:** `npm run build`
4. Set the **Output Directory:** `dist`
5. Add the following **Environment Variables**:
   - `VITE_API_URL`: The URL of your deployed backend (e.g., `https://githubx-api.onrender.com`).

---

## 4. Local / Docker

A `docker-compose.yml` is included at the repository root for running the stack locally with Docker. Copy `backend/.env.example` to `backend/.env` and fill in the values above before starting.

---

## 5. Production Checklist

### Security

- [x] All API routes are protected with `authMiddleware`.
- [x] JWT tokens are stored securely (LocalStorage/Cookies).
- [x] Sensitive variables are hidden in `.env`.

### UX & Performance

- [x] Centralized API layer with interceptors.
- [x] Skeleton loaders for smooth loading.
- [x] Real-time global search with debouncing.
- [x] Glassmorphism & premium UI animations.

### Monitoring

- Ensure you have configured CORS properly in the backend to only allow your frontend domain (`CLIENT_URL` / `FRONTEND_URL`).

---

## 6. Troubleshooting

- **CORS Error:** Double-check `CLIENT_URL` and `FRONTEND_URL` in backend env and `VITE_API_URL` in frontend env.
- **Connection Refused:** Ensure the backend is actually running on the specified port.
- **AI features failing:** Check that `GEMINI_API_KEY` is set in the backend environment.
