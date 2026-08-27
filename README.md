# 💬 WhatsApp Web Clone | Full-Stack Real-Time Chat Application

🚀 **Live Deployment URL:** [https://full-stack-chat-app-3tnq.onrender.com](https://full-stack-chat-app-3tnq.onrender.com)  
💻 **GitHub Repository:** [https://github.com/archisha-codes/ChatAPP](https://github.com/archisha-codes/ChatAPP)

A modern, feature-rich WhatsApp Web Clone built using the **MERN Stack** (MongoDB, Express, React, Node.js) and **Socket.IO**. Includes real-time one-on-one messaging, custom wallpapers (preset SVG doodles + custom photo uploads), 35+ global UI themes with persistence, voice/video calls, voice notes, PDF document preview cards, View Once media, message pinning/starring, and an intelligent WhatsApp-style auto-scroll container.

---

## 🌟 Key Features

- **💬 Real-Time Instant Messaging**: Socket.IO bi-directional WebSocket integration with real-time delivery status checkmarks and unread badges.
- **📜 WhatsApp-Style Intelligent Auto-Scroll**:
  - Chronological message flow (oldest → newest at the bottom).
  - Smooth auto-scrolling to the latest message on initial load and when sending/receiving messages near the bottom.
  - Non-intrusive floating `↓ New messages` indicator button when manually scrolling up through chat history.
- **🎨 Global Theme System (35+ DaisyUI Themes)**:
  - Global color theme selector (Sakura, Dark, Light, Cyberpunk, Emerald, Valentine, Sunset, Coffee, etc.).
  - Centralized Zustand store (`useThemeStore`) synchronizing `document.documentElement` attributes (`data-theme`) and persisting across route changes and browser refreshes (`localStorage`).
- **🖼️ Custom & Preset Wallpapers**:
  - Preset SVG Doodle wallpapers (WhatsApp Classic, Emerald Teal, Midnight Blue, Sunset Orange, Sakura Pink, Light Doodle, Solid Dark/Light).
  - **Custom Wallpaper Uploader**: Upload any photo from your local device or paste an external image URL with live thumbnail previews.
  - Wallpaper pattern tiles and scrolls smoothly behind messages with zero container overflow.
- **📞 Voice & Video Calls**: Interactive call overlay modal with audio/video stream controls and incoming call alerts.
- **🎙️ Voice Notes & Media Support**:
  - Record & send voice messages with interactive audio waveform visualizations.
  - Image attachments with Cloudinary storage fallback.
  - PDF & Document preview cards with title, size, and download actions.
  - **View Once Media**: Disappearing photo messages with fullscreen viewing modal.
- **📌 Interactive Message Tools**:
  - Reply preview bar (`Replying to...`).
  - Message pinning bar (`Pinned:` header).
  - Starred messages, Copy text, Delete for Me, Delete for Everyone.
- **⚡ Resilient Offline Database Fallback**: Built-in fallback database system (`localDb`) ensuring uninterrupted application testing even when MongoDB is offline or disconnected.

---

## 📷 Application Screenshots

### 💬 Real-Time Chat & Voice Notes Interface
![Real-Time Chat Interface](docs/screenshots/chat_interface.png)

---

### 📞 Call History & Recent Calls Log
![Recent Calls Log](docs/screenshots/recent_calls.png)

---

### 🎨 Global Theme Customization (35+ DaisyUI Themes)
![Global Theme Selector Grid](docs/screenshots/theme_selector.png)

---

### 🖼️ Preset & Custom Photo Wallpaper Settings
![Wallpaper Settings & Custom Upload](docs/screenshots/wallpaper_settings.png)

---

### 📷 Media Attachments & Image Sharing
![Media Attachments Preview](docs/screenshots/media_attachments.png)

---

## 🛠️ Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Frontend** | React 18, Vite, Zustand, Tailwind CSS, DaisyUI, Lucide React Icons, Axios, Socket.IO Client |
| **Backend** | Node.js, Express 5, Socket.IO, MongoDB & Mongoose, Cloudinary, JWT (JSON Web Tokens), BcryptJS |
| **State & Persistence** | Zustand Stores (`useChatStore`, `useAuthStore`, `useThemeStore`), LocalStorage |

---

## 📁 Repository Structure

```
full-stack-chat-app/
├── backend/
│   ├── index.js                  # Production server & static file serving entry point
│   ├── src/
│   │   ├── controllers/          # Request handlers (auth, message, call)
│   │   ├── lib/                  # Database, Socket.IO setup, localDb fallback
│   │   ├── middleware/           # JWT auth protection
│   │   ├── models/               # MongoDB schemas (User, Message, Call)
│   │   └── routes/               # API route definitions
│   ├── .env                      # Environment variables
│   └── package.json
├── docs/
│   └── screenshots/              # Application screenshots
│       ├── chat_interface.png
│       ├── recent_calls.png
│       ├── theme_selector.png
│       ├── wallpaper_settings.png
│       └── media_attachments.png
├── frontend/
│   ├── src/
│   │   ├── components/           # UI components (ChatContainer, ChatHeader, Sidebar, LeftRail, MessageInput)
│   │   ├── pages/                # Page views (HomePage, SettingsPage, ProfilePage, LoginPage, SignUpPage)
│   │   ├── store/                # Zustand state stores (useChatStore, useAuthStore, useThemeStore)
│   │   ├── lib/                  # Axios instance & utility helpers
│   │   ├── index.css             # Theme CSS variables & custom scrollbar styles
│   │   └── App.jsx               # Application root & theme synchronization
│   ├── index.html
│   ├── vite.config.js
│   └── package.json
├── package.json                  # Root build & start scripts
├── DEPLOYMENT.md                 # Deployment documentation guide
└── README.md
```

---

## ⚙️ Environment Variables

Create a `.env` file in the `backend/` directory:

```env
PORT=3000
MONGODB_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/chatapp?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
NODE_ENV=development

# Cloudinary Configuration (Optional for media uploads)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## 🚀 Getting Started Locally

### 1. Clone the Repository
```bash
git clone https://github.com/archisha-codes/ChatAPP.git
cd full-stack-chat-app
```

### 2. Install Dependencies
```bash
# Install root, backend, and frontend dependencies
npm install
npm install --prefix backend
npm install --prefix frontend
```

### 3. Run Development Servers
```bash
# Start backend server (Port 3000)
cd backend
npm run dev

# In a new terminal, start frontend Vite dev server (Port 5173)
cd frontend
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## 📦 Deployment Guide

To deploy the unified application to **Render**, **Railway**, or **Heroku**:

### Render Deployment (Recommended)
1. Push your repository to GitHub.
2. Log into [Render.com](https://render.com) and create a **Web Service**.
3. Connect your GitHub repository (`ChatAPP`).
4. Set the following build and start configurations:
   - **Environment**: `Node`
   - **Build Command**: `npm run build`
   - **Start Command**: `npm start`
5. Add your **Environment Variables** in the Render Dashboard (`MONGODB_URI`, `JWT_SECRET`, `NODE_ENV=production`, `CLOUDINARY_*`).
6. Click **Deploy Web Service**.

> For detailed step-by-step deployment instructions across Render, Railway, Vercel, and Docker, refer to [DEPLOYMENT.md](file:///c:/Users/archi/Downloads/chattingapp/full-stack-chat-app/DEPLOYMENT.md).

---

## 📝 License
This project is licensed under the ISC License.
