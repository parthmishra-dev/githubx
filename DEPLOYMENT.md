# 🚀 Deployment Guide: GitHub Clone (MERN)

This document provides step-by-step instructions for deploying the GitHub Clone application to production.

---

## 1. Prerequisites
- [ ] **MongoDB Atlas:** Create a cluster and get your connection string.
- [ ] **GitHub Repo:** Host your code on GitHub.
- [ ] **Vercel/Netlify:** Account for frontend deployment.
- [ ] **Render/Railway:** Account for backend deployment.

---

## 2. Backend Deployment (Render/Railway)

### Steps:
1. Connect your GitHub repository to **Render** or **Railway**.
2. Select the `backend` directory as the root.
3. Set the **Build Command:** `npm install`
4. Set the **Start Command:** `node index.js start`
5. Add the following **Environment Variables**:
   - `MONGODB_URI`: Your MongoDB Atlas connection string.
   - `JWT_SECRET_KEY`: A strong random string.
   - `CLIENT_URL`: The URL where your frontend will be hosted (e.g., `https://github-clone-client.vercel.app`).
   - `PORT`: `3000` (or leave it to the platform).

---

## 3. Frontend Deployment (Vercel/Netlify)

### Steps:
1. Connect your GitHub repository.
2. Select the `frontend` directory as the root.
3. Set the **Build Command:** `npm run build`
4. Set the **Output Directory:** `dist`
5. Add the following **Environment Variables**:
   - `VITE_API_URL`: The URL of your deployed backend (e.g., `https://github-clone-api.onrender.com`).

---

## 4. Production Checklist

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
- Ensure you have configured CORS properly in the backend to only allow your frontend domain.

---

## 5. Troubleshooting
- **CORS Error:** Double-check `CLIENT_URL` in backend env and `VITE_API_URL` in frontend env.
- **Connection Refused:** Ensure the backend is actually running on the specified port.
- **Socket.io Disconnects:** If using Render, ensure "Web Service" is selected (not "Static Site") to support WebSockets.

---

**Happy Deploying! 🚀**
