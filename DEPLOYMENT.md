# 🚀 Production Deployment Guide

This guide provides step-by-step instructions for deploying the **WhatsApp Web Clone (chatAPP)** to cloud hosting platforms like **Render**, **Railway**, **Heroku**, or **Vercel + Backend Host**.

---

## 🛠️ Build & Architecture Overview

The repository is structured as a unified monorepo:
- Root [`package.json`](file:///c:/Users/archi/Downloads/chattingapp/full-stack-chat-app/package.json):
  ```json
  "scripts": {
    "build": "npm install --prefix backend && npm install --prefix frontend && npm run build --prefix frontend",
    "start": "npm run start --prefix backend"
  }
  ```
- **Backend**: Express 5 server listening on `process.env.PORT || 3000`.
- **Frontend**: Vite React app compiled to `frontend/dist`.
- **Production Mode**: When `NODE_ENV=production`, the Express backend serves static assets from `frontend/dist` and handles single-page app (SPA) fallback routing.

---

## 🌐 Option 1: Deploying to Render (Recommended Single Web Service)

Render provides free hosting for full-stack Node.js applications with WebSocket support.

### Step-by-Step Render Setup

1. **Push your code to GitHub**:
   Ensure all changes are committed and pushed to your GitHub repository.

2. **Create Web Service on Render**:
   - Go to [dashboard.render.com](https://dashboard.render.com/)
   - Click **New +** → **Web Service**
   - Connect your GitHub account and select your repository (`ChatAPP`).

3. **Configure Service Settings**:
   - **Name**: `chatapp-web` (or your preferred service name)
   - **Region**: Choose the region closest to your users (e.g., Oregon, Frankfurt, Singapore)
   - **Branch**: `main`
   - **Root Directory**: (Leave blank / root)
   - **Runtime**: `Node`
   - **Build Command**:
     ```bash
     npm run build
     ```
   - **Start Command**:
     ```bash
     npm start
     ```

4. **Set Environment Variables**:
   Under the **Environment** section, add the following key-value pairs:

   | Key | Value | Description |
   | :--- | :--- | :--- |
   | `NODE_ENV` | `production` | Enables production static file serving |
   | `PORT` | `10000` | (Render sets `PORT` automatically; backend reads `process.env.PORT`) |
   | `MONGODB_URI` | `mongodb+srv://user:pass@cluster.mongodb.net/chatapp` | MongoDB connection string |
   | `JWT_SECRET` | `your_secret_jwt_key_32chars` | Random secure string for authentication tokens |
   | `CLOUDINARY_CLOUD_NAME` | `your_cloud_name` | (Optional) Cloudinary media storage |
   | `CLOUDINARY_API_KEY` | `your_api_key` | (Optional) Cloudinary API Key |
   | `CLOUDINARY_API_SECRET` | `your_api_secret` | (Optional) Cloudinary API Secret |

5. **Deploy & Verify**:
   - Click **Create Web Service**.
   - Monitor the build logs. You should see:
     ```
     ==> Running build command 'npm run build'...
     ==> Running start command 'npm start'...
     🚀 Starting server initialization...
     ✅ Socket imported
     ✅ Middleware configured
     ✅ Routes mounted
     ✅ Static files configured from: /opt/render/project/src/frontend/dist
     ✅ Database connected
     🚀 Server running on port 10000
     ```
   - Test your deployment URL (e.g., `https://chatapp-web.onrender.com`).
   - Verify health check at `https://chatapp-web.onrender.com/api/health`.

---

## 🚂 Option 2: Deploying to Railway

Railway offers high-performance container hosting with automatic Git deployments.

1. Go to [railway.app](https://railway.app/) and create a **New Project**.
2. Select **Deploy from GitHub repo** and choose `ChatAPP`.
3. Go to **Variables** tab and add:
   - `NODE_ENV` = `production`
   - `MONGODB_URI` = `mongodb+srv://...`
   - `JWT_SECRET` = `your_jwt_secret`
   - `CLOUDINARY_*` credentials if using media upload.
4. Railway detects `package.json` root scripts automatically and runs `npm run build` followed by `npm start`.

---

## 🛡️ Production Checklist & Troubleshooting

### 1. MongoDB Connection Issues
- Ensure your MongoDB Atlas IP Access List includes `0.0.0.0/0` (Allow Access from Anywhere) so cloud server IPs can connect.
- Verify database name is appended in URI (e.g., `...mongodb.net/chatapp`).

### 2. WebSocket / Socket.IO Connection Errors
- Check that `axios.js` and `useAuthStore.js` resolve relative paths (`/` and `/api`) in production mode (`import.meta.env.MODE === "production"`).

### 3. Image Uploads Failing
- Ensure Cloudinary credentials (`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`) are populated in Environment Variables.

### 4. Health Check Verification
Verify health check endpoint:
```bash
curl https://your-app-domain.com/api/health
```
Expected response:
```json
{
  "status": "OK",
  "timestamp": "2026-08-27T10:45:00.000Z",
  "environment": "production"
}
```
