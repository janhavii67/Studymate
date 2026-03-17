# 📚 Studymate - Full Setup & Testing Guide

## 🎯 Quick Start

Your project has two servers and a React frontend. Follow these steps to run and test everything.

---

## 📋 Prerequisites

- **Node.js** (v14+) & **npm**
- **MongoDB** (local or cloud connection string)
- **YouTube Data API v3 Key** (free from Google Cloud Console)

---

## 🔑 Step 1: Get YouTube Data API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project
3. Enable **YouTube Data API v3**:
   - Search for "YouTube Data API v3"
   - Click **Enable**
4. Create API Key:
   - Go to **Credentials** → **Create Credentials** → **API Key**
   - Copy your key

**Save this key** — you'll need it in Step 4.

---

## 🚀 Step 2: Backend Setup

### 2.1 Install Dependencies
```bash
cd backend
npm install
```

### 2.2 Configure Environment Variables (Optional)

Create a `.env` file in the `backend/` folder:
```env
YOUTUBE_API_KEY=YOUR_API_KEY_HERE
PORT=5000
YT_PORT=5001
MONGO_URI=mongodb://localhost:27017/studymate
JWT_SECRET=your_jwt_secret_key
```

Or set them via PowerShell (Windows):
```powershell
$env:YOUTUBE_API_KEY="YOUR_API_KEY_HERE"
```

---

## ⚙️ Step 3: Start the Servers

### Terminal 1: Main Backend (Authentication, Courses, Schedule)
```bash
cd backend
npm run dev
# Output: Server running on port 5000
```

### Terminal 2: YouTube Playlist Server
```bash
cd backend
npm run yt-server
# Output: YouTube playlist server running on http://localhost:5001
```

### Terminal 3: React Frontend (Vite)
```bash
cd frontend
npm install
npm run dev
# Output: Local: http://localhost:5173/
```

---

## 🧪 Step 4: Testing the Full Flow

### 4.1 Test User Registration & Login
1. Open browser → http://localhost:5173/register
2. Create an account
3. Go to http://localhost:5173/login
4. Add admin user
   - Set `ADMIN_EMAIL` in `.env` to the address you want to grant admin rights.
   - Register a new account using that email (you can reuse `test@example.com`).
   - After registration, server will assign `role: admin` automatically.

5. Sign in with your credentials

✅ Should redirect to dashboard

### 4.2 Test YouTube Playlist Extractor

**Option A: Using the Simple HTML Page**
1. Open `frontend/playlist.html` directly in browser
2. Paste your YouTube API Key in the first field
3. Paste a playlist URL:
   ```
   https://www.youtube.com/playlist?list=PLsyeobzWxl7pe_IiTfNyr55kwJPWbgxB5
   ```
4. Click **Get Videos**

**Expected Output:**
- A list of video titles with links to YouTube

**Option B: Using the React Courses Page**
1. After login, go to http://localhost:5173/courses
2. View the **Web Development** tab
3. Click **Watch** buttons to view the sample lecture (hardcoded demo)

### 4.3 Test Course Management
1. In Courses page, add a new course
2. Add topics with deadlines and estimated hours
3. View them in the Dashboard (total tasks, completed, pending)

### 4.4 Test Schedule Generation
1. After adding courses, go to http://localhost:5173/schedule
2. Click "Generate Schedule" (or reload the page)
3. See tasks automatically scheduled (max 4 hours per day)

---

## 🐛 Troubleshooting

### "Failed to fetch videos" error
**Causes & Fixes:**
1. ✅ **API Key missing or invalid**
   - Verify key in [Google Cloud Console](https://console.cloud.google.com/)
   - Make sure YouTube Data API v3 is **Enabled**
   - Paste key correctly in the input field

2. ✅ **Server not running on port 5001**
   ```bash
   # Check what's using 5001 (Windows PowerShell):
   netstat -ano | findstr :5001
   ```
   Kill the process or change `YT_PORT` in `.env`

3. ✅ **Playlist is private**
   - Use a public playlist
   - Test with the provided sample link

4. ✅ **CORS error**
   - Make sure the backend is running with CORS enabled (already done in code)

### "Cannot connect to MongoDB"
- Start MongoDB locally: `mongod`
- Or update `MONGO_URI` in `.env` to a valid MongoDB Atlas connection

### Frontend not loading
- Clear browser cache (Ctrl+Shift+Delete)
- Run `npm run dev` from `frontend/` folder
- Check console for errors (F12 → Console tab)

---

## 📁 Project Structure

```
backend/
├── server.js              # Main API (Auth, Courses, Schedule)
├── playlistServer.js      # YouTube Playlist extraction
├── controllers/           # Business logic
├── models/                # MongoDB schemas
├── routes/                # API endpoints
├── middleware/            # Auth middleware
└── package.json

frontend/
├── src/
│   ├── pages/            # Routes (Login, Dashboard, Courses, etc.)
│   ├── components/       # Reusable UI components
│   └── api.js            # Axios instance for API calls
├── playlist.html         # Simple playlist extractor page
└── package.json
```

---

## 🔗 API Endpoints

| Method | Endpoint              | Auth | Purpose |
|--------|----------------------|------|---------|
| POST   | `/api/auth/register` | ❌   | Create account |
| POST   | `/api/auth/login`    | ❌   | Login & get token |
| GET    | `/api/course`        | ✅   | Fetch user's courses |
| POST   | `/api/course`        | ✅   | Create course |
| PUT    | `/api/course/:id`    | ✅   | Update course topics |
| DELETE | `/api/course/:id`    | ✅   | Delete course |
| GET    | `/api/schedule/generate` | ✅ | Generate study schedule |
| POST   | *localhost:5001*/get-playlist | ❌ | Extract YouTube playlist videos |

---

## ✨ Features Implemented

✅ User authentication (register, login, JWT)  
✅ Course management (CRUD)  
✅ Topic tracking with deadlines  
✅ Automatic schedule generation (max 4 hrs/day)  
✅ Task completion tracking  
✅ YouTube playlist extractor (standalone server)  
✅ Dark-themed, tabbed course library UI  
✅ Responsive React frontend with Tailwind CSS  

---

## 🎓 Sample Test Data

**Test User:**
```
Email: test@example.com
Password: password123
```

**Test Playlist (Web Development):**
```
https://www.youtube.com/playlist?list=PLsyeobzWxl7pe_IiTfNyr55kwJPWbgxB5
```

---

## 📞 Need Help?

1. Check the **Troubleshooting** section above
2. Verify all 3 servers are running (ports 5000, 5001, 5173)
3. Check browser console (F12) for errors
4. Check backend terminal logs for API errors

---

**Happy studying! 🚀**
