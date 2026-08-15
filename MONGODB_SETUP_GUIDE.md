# 🍃 MongoDB Setup & Multi-User Configuration Guide

This guide will walk you through setting up a **real MongoDB database** (MongoDB Atlas Cloud or Local MongoDB) so multiple users can register, log in from different browsers/devices, and chat in real-time.

---

## 🌟 Method 1: MongoDB Atlas (Cloud Database - Free)

MongoDB Atlas is the easiest way to host a database online for free so users on different computers or mobile phones can connect.

### Step 1: Create a Free Atlas Account
1. Go to [MongoDB Atlas](https://www.mongodb.com/cloud/atlas/register) and create a free account.
2. Select the **M0 Free Shared Cluster**.
3. Choose your closest region (e.g. AWS / N. Virginia or Mumbai).
4. Click **Create Cluster**.

### Step 2: Set Up Database Access (Username & Password)
1. Go to **Security** -> **Database Access** in the left sidebar.
2. Click **Add New Database User**.
3. Set **Authentication Method** to **Password**.
4. Set Username: `chatapp` (or your choice).
5. Set Password: `YourSecurePassword123` (Save this!).
6. Under **Database User Privileges**, select **Read and write to any database**.
7. Click **Add User**.

### Step 3: Set Up Network Access (IP Whitelist - VERY IMPORTANT)
1. Go to **Security** -> **Network Access** in the left sidebar.
2. Click **Add IP Address**.
3. Click **Allow Access from Anywhere** (`0.0.0.0/0`).
   > ⚠️ **Note:** Allowing `0.0.0.0/0` ensures your backend can connect from your home WiFi, university network, or deployment platform (Render/Vercel) without getting DNS/connection refused errors.
4. Click **Confirm**.

### Step 4: Get Your Connection String
1. Go to **Database** -> **Overview** in the left sidebar.
2. Click **Connect** next to your cluster.
3. Choose **Drivers** (Node.js).
4. Copy the connection string. It looks like:
   ```env
   mongodb+srv://chatapp:<password>@cluster0.abcde.mongodb.net/chatapp?retryWrites=true&w=majority
   ```
5. Replace `<password>` with your actual database password.

### Step 5: Update Your Backend `.env` File
Open `backend/.env` and set `MONGODB_URI`:
```env
MONGODB_URI=mongodb+srv://chatapp:YourSecurePassword123@cluster0.abcde.mongodb.net/chatapp?retryWrites=true&w=majority
PORT=3000
JWT_SECRET=mysupersecretjwtkey123
CLOUDINARY_CLOUD_NAME=dh9gs449u
CLOUDINARY_API_KEY=322562423646423
CLOUDINARY_API_SECRET=gKpawDHwhM6p8R3rjotEYa9OaVI
```

---

## 💻 Method 2: Local MongoDB (Offline / Local Machine)

If you prefer to run MongoDB locally on your Windows PC:

1. Download and install [MongoDB Community Server](https://www.mongodb.com/try/download/community).
2. Start the MongoDB service on Windows (`net start MongoDB` or via Windows Services).
3. Set `MONGODB_URI` in `backend/.env`:
   ```env
   MONGODB_URI=mongodb://127.0.0.1:27017/chatapp
   ```

---

## 👥 How to Test Multiple Users Chatting in Real-Time

1. **Start the Backend Server**:
   ```bash
   cd backend
   npm run dev
   ```
2. **Start the Frontend Dev Server**:
   ```bash
   cd frontend
   npm run dev
   ```
3. **Open 2 Different Browser Windows**:
   - Window 1 (Normal Chrome): Go to `http://localhost:5173`, click **Create Account**, and register User A (e.g., *Alice*).
   - Window 2 (Incognito Mode or Firefox): Go to `http://localhost:5173`, click **Create Account**, and register User B (e.g., *Bob*).
4. **Start Chatting**:
   - User A will see User B listed in their WhatsApp Contacts sidebar!
   - Select User B and send text messages, voice notes, location pins, view-once photos, or start a video call.
   - Messages and online green status indicators will instantly sync via Socket.IO!
