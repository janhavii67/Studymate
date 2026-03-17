# 🧪 TESTING CHECKLIST & VERIFICATION

## Pre-Test Setup

### 1️⃣ Get YouTube API Key (Required)
- [ ] Go to https://console.cloud.google.com/
- [ ] Create a new project (or select existing)
- [ ] Search for "YouTube Data API v3" and **Enable** it
- [ ] Go to **Credentials** → **Create Credentials** → **API Key**
- [ ] Copy the API key and save it
- [ ] **Note:** API Key goes into the UI field, not environment (though env works too)

### 2️⃣ Verify MongoDB (Optional - for persistence)
- [ ] If using local MongoDB:
  ```powershell
  # Windows - start MongoDB
  mongod
  ```
- [ ] Or use MongoDB Atlas (cloud) and update `MONGO_URI` in backend/.env

### 3️⃣ Open 3 Terminal Windows

---

## 🎬 START THE SERVERS

### Terminal 1: Main Backend
```bash
cd backend
npm install # (if not done)
npm run dev
```
**Expected Output:**
```
Server running on port 5000
MongoDB connected successfully
```

✅ **Success:** If you see both messages and no errors

❌ **If MongoDB fails:**
- That's OK for testing (auth still works in memory)
- Or start MongoDB locally: `mongod`

---

### Terminal 2: YouTube Playlist Server
```bash
cd backend
npm run yt-server
```
**Expected Output:**
```
YouTube playlist server running on http://localhost:5001
```

✅ **Success:** Server is running on port 5001

---

### Terminal 3: React Frontend
```bash
cd frontend
npm install # (if not done)
npm run dev
```
**Expected Output:**
```
Local: http://localhost:5173/
press h to show help
```

✅ **Success:** Dev server is running

---

## 🪟 BROWSER TESTING

### ✅ Test 1: Registration Page
1. Open **http://localhost:5173/register**
2. Fill in:
   - Name: `Test User`
   - Email: `test@example.com`
   - Password: `password123`
3. Click **Sign up**

**Expected Result:**
- ✅ Redirects to login page
- ✅ No error messages

---

### ✅ Test 2: Login Page
1. Go to **http://localhost:5173/login** (or back to it after registration)
2. Enter:
   - Email: `test@example.com`
   - Password: `password123`
3. Click **Sign in**

**Expected Result:**
- ✅ Redirects to Dashboard
- ✅ Token stored in localStorage

**Debug:** Open DevTools (F12) → Application → Storage → Local Storage → check `token` key

---

### ✅ Test 3: Dashboard
1. Already on Dashboard after login
2. Verify:
   - [ ] Page title: "Your Progress Dashboard"
   - [ ] 3 stat cards visible (Total Tasks, Completed, Pending)
   - [ ] Progress bar (initially 0%)

**Expected Result:**
- ✅ All elements render
- ✅ Stats are fetched from API
- ✅ "Pending: 0" (no courses added yet)

---

### ✅ Test 4: Course Management
1. Click **Courses** in left sidebar
2. Verify page title: "Course Management"

#### Add a Course
3. Enter course name: `Web Development Basics`
4. Click **Add Course** button

**Expected Result:**
- ✅ Course appears in the list below
- ✅ Input field clears

#### Add a Topic
5. In the course card, fill:
   - Topic Title: `HTML Fundamentals`
   - Deadline: (pick a date in the future)
   - Hours: `2`
6. Click **Add Topic** button

**Expected Result:**
- ✅ Topic appears in the "Topics & Tasks" section
- ✅ Shows deadline and hours
- ✅ Status badge shows "Pending"

#### Delete a Topic
7. Click trash icon next to the topic

**Expected Result:**
- ✅ Topic is removed from list

---

### ✅ Test 5: Dashboard Updates
1. Go back to **Dashboard**
2. Verify stats:
   - [ ] Total Tasks: `1` (or however many you added)
   - [ ] Completed: `0`
   - [ ] Pending: `1`
   - [ ] Progress: `0%`

**Expected Result:**
- ✅ Stats reflect the course data
- ✅ API fetched fresh data

---

### ✅ Test 6: Schedule Generation
1. Click **Schedule** in sidebar
2. Page should auto-fetch and display

**Expected Result:**
- ✅ Shows "Generating your optimal study schedule..." (briefly)
- ✅ Displays a day card with your topic
- ✅ Shows: date, total hours, task details
- ✅ "Mark Complete" button visible

#### Mark Task Complete
3. Click **Mark Complete** button

**Expected Result:**
- ✅ Schedule updates
- ✅ Task disappears (moved to completed)
- ✅ Dashboard shows task as "Completed"

---

### ✅ Test 7: YouTube Playlist Extractor
1. Open **frontend/playlist.html** in browser (double-click file, or navigate in file explorer)
2. See the dark playlist extractor page

#### Enter API Key
3. Paste your YouTube API key in the **"YouTube API Key"** field

#### Enter Playlist URL
4. Clear the placeholder and enter:
   ```
   https://www.youtube.com/playlist?list=PLsyeobzWxl7pe_IiTfNyr55kwJPWbgxB5
   ```
   (This is a real web dev playlist)

5. Click **Get Videos** button

**Expected Result:**
- ✅ Loading happens (brief)
- ✅ Video list appears with clickable YouTube links
- ✅ Each video shows title and link

**If it fails ("Failed to fetch videos"):**
- ❌ API key is invalid → re-check in Google Cloud Console
- ❌ Port 5001 not running → verify Terminal 2 is running
- ❌ Playlist is private → use a public playlist
- ❌ Check browser console (F12) for CORS or network errors

---

### ✅ Test 8: Import Playlist into Courses
1. Start backend and frontend servers (see earlier tests)
2. Log in using credentials from Test 2 (`test@example.com` / `password123`)
3. Navigate to **Courses** page
4. Click **Import YouTube Playlist** button in the header
5. When prompted, paste a public playlist URL and (optionally) a course name
6. After confirmation you should see an alert and the new course appear in the list
7. Select the new course category to view the imported topics; each row will have a "Watch" link that opens the corresponding video

---

### ✅ Test 9: Responsive Design
1. Open any page (Dashboard, Courses, Schedule)
2. Press **F12** to open DevTools
3. Click **Toggle device toolbar** (phone icon)

---

### ✅ Test 10: 404 Page
1. Navigate to a non-existent URL on the frontend (e.g. http://localhost:5176/random)
2. Verify the 404 page shows with “404” and a button to return home
3. Confirm behaviour both when logged in and logged out

---

### ✅ Test 11: Admin-only YouTube Import
1. Ensure an admin account exists (see setup docs). Login as admin.
2. Visit **Courses** page → import button should appear.
3. Import a playlist and confirm course added.
4. Log out and register/login as a normal user (or use different email).
5. On Courses page, import button should be hidden.
6. Attempt manual POST to `/api/course/import-playlist` with token – server should return 403.


4. Test different screen sizes:
   - [ ] Mobile (375px)
   - [ ] Tablet (768px)
   - [ ] Desktop (1080px+)

**Expected Result:**
- ✅ Layout adapts properly
- ✅ Sidebar collapses on mobile
- ✅ Text is readable
- ✅ Buttons clickable

---

### ✅ Test 9: Logout
1. Click **Logout** button (bottom of sidebar)

**Expected Result:**
- ✅ Redirects to login page
- ✅ Token removed from localStorage
- ✅ Cannot access Dashboard without logging in again

---

## 📊 Final Verification Checklist

| Feature | Status | Notes |
|---------|--------|-------|
| Backend server starts on 5000 | ☐ | Check Terminal 1 |
| Playlist server starts on 5001 | ☐ | Check Terminal 2 |
| Frontend dev server on 5173 | ☐ | Check Terminal 3 |
| User registration works | ☐ | Can create new account |
| User login works | ☐ | Token stored |
| Dashboard displays stats | ☐ | Fetches from API |
| Can add courses | ☐ | POST /api/course works |
| Can add topics | ☐ | PUT /api/course/:id works |
| Schedule generates | ☐ | Respects 4hr/day limit |
| Can mark tasks complete | ☐ | Status changes to "completed" |
| Playlist extractor works | ☐ | With valid API key |
| Responsive on mobile | ☐ | Layout adapts |
| Logout works | ☐ | Returns to login |

---

## 🐛 Troubleshooting

### Scenario: "Server running on port 5000" but API calls fail

**Check:**
```powershell
# Windows PowerShell - see what's listening on 5000
netstat -ano | findstr :5000
```
If running, try in browser:
```
http://localhost:5000/
```
You should see: `"Student Stress Releaser API is running..."`

---

### Scenario: "Cannot POST /api/auth/register" 404 error

**Check:**
1. Backend server must be running (Terminal 1)
2. URL must be `http://localhost:5000/api/auth/register`
3. Check backend logs for errors
4. Verify `backend/routes/auth.js` exists

---

### Scenario: Playlist extractor shows "Failed to fetch videos"

**Checklist:**
- [ ] API key is valid (test in Google Cloud Console)
- [ ] YouTube Data API v3 is **Enabled** in project
- [ ] Playlist server running: `npm run yt-server`
- [ ] Playlist URL format correct: `https://www.youtube.com/playlist?list=PLxxxxxx`
- [ ] Playlist is **public** (private won't work)
- [ ] Check browser console (F12 → Console) for detailed error

---

### Scenario: CORS error when calling playlist server

**Fix:**
- Playlist server has CORS enabled (already done in code)
- Make sure port 5001 is accessible
- Check firewall settings

---

## ✨ Success Criteria

You've passed all tests when:
- ✅ Can register & login
- ✅ Dashboard shows accurate stats
- ✅ Can add courses & topics
- ✅ Schedule generates correctly
- ✅ Can mark tasks complete
- ✅ Playlist extractor works with your API key
- ✅ All pages are responsive
- ✅ No console errors in browser (F12)

---

## 📞 Quick Reference

**API Base URL:** `http://localhost:5000/api`  
**Playlist Server:** `http://localhost:5001`  
**Frontend Dev:** `http://localhost:5173`  

**User for Testing:**
```
Email: test@example.com
Password: password123
```

**Sample Playlist:**
```
https://www.youtube.com/playlist?list=PLsyeobzWxl7pe_IiTfNyr55kwJPWbgxB5
```

---

**Good luck with testing! 🚀**
