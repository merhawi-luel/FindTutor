# Troubleshooting: Job Posting Not Working

## Quick Diagnosis

### Step 1: Check User Role
Job posting is **only available for "family" role**.

**How to check:**
1. Login to your account
2. Go to Dashboard
3. Look at your profile - it should say "Role: Family"

**If you're a tutor or agency:**
- You cannot post jobs
- You can only apply to jobs
- Register a new account with "family" role to post jobs

---

### Step 2: Check Servers Are Running

**Backend (Port 5000):**
```bash
cd server
npm run dev
```

**You should see:**
```
Connected to MongoDB
Server running on port 5000
```

**Frontend (Port 3000):**
```bash
cd client
npm run dev
```

**You should see:**
```
VITE v4.x.x  ready in xxx ms
➜  Local:   http://localhost:3000/
```

---

### Step 3: Test Backend API

**Open browser or terminal:**
```bash
curl http://localhost:5000/api/health
```

**Should return:**
```json
{"status":"ok","message":"FindTutor API is running"}
```

**If this fails:**
- Backend is not running
- Port 5000 is blocked
- Check server logs for errors

---

### Step 4: Check Browser Console

**Open DevTools:**
1. Press F12 (or right-click → Inspect)
2. Go to "Console" tab
3. Try posting a job
4. Look for error messages

**Common errors:**

**"Network Error"**
- Backend not running
- Wrong port
- CORS issue

**"401 Unauthorized"**
- Not logged in
- Token expired
- Login again

**"403 Forbidden"**
- Wrong user role (not family)
- Register as family

**"400 Bad Request"**
- Missing required fields
- Check form validation
- See server logs for details

---

### Step 5: Check Server Logs

**In server terminal, you should see:**
```
Creating job with data: { title: '...', description: '...', ... }
User: 507f1f77bcf86cd799439011
Job created successfully: 507f191e810c19729de860ea
```

**If you see errors:**
- Read the error message
- Check MongoDB connection
- Check user authentication

---

## Common Issues & Solutions

### Issue 1: "This page is only available for families"

**Cause:** You're logged in as tutor or agency

**Solution:**
1. Logout
2. Register new account
3. Select "Family" as role
4. Login with new account

---

### Issue 2: "Failed to post job"

**Possible causes:**
- Backend not running
- Network error
- Validation error
- Database error

**Solution:**
1. Check backend is running: `curl http://localhost:5000/api/health`
2. Check browser console for error details
3. Check server logs for error message
4. Verify all required fields are filled

---

### Issue 3: Job posts but doesn't appear in "My Jobs"

**Cause:** Database or query issue

**Solution:**
1. Refresh the page
2. Check server logs for errors
3. Check MongoDB connection
4. Verify job was created: Check server logs for "Job created successfully"

---

### Issue 4: "Please add at least one subject"

**Cause:** No subjects added to the job

**Solution:**
1. Type a subject in the "Subjects Needed" field
2. Click "Add" button (or press Enter)
3. Subject should appear as a tag below
4. Add at least one subject before submitting

---

### Issue 5: Network Error / Cannot connect

**Cause:** Backend not running or wrong port

**Solution:**

**Check backend:**
```bash
cd server
npm run dev
```

**Check port 5000 is free:**
```bash
# Windows
netstat -ano | findstr :5000

# If port is in use, kill the process or change port in server/.env
```

**Check proxy in vite.config.js:**
```javascript
server: {
  port: 3000,
  proxy: {
    '/api': {
      target: 'http://localhost:5000',  // Should match backend port
      changeOrigin: true
    }
  }
}
```

---

### Issue 6: CORS Error

**Cause:** Backend CORS not configured

**Solution:**

**Check server/index.js has:**
```javascript
const cors = require('cors');
app.use(cors());
```

**If still having issues, use specific origin:**
```javascript
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
```

---

### Issue 7: MongoDB Connection Error

**Cause:** Database not connected

**Solution:**

**Check server logs for:**
```
MongoDB connection error: ...
```

**Verify .env has correct connection string:**
```env
MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/findtutor?...
```

**Test connection:**
1. Go to MongoDB Atlas
2. Check cluster is running
3. Check IP whitelist (should have 0.0.0.0/0)
4. Check username/password are correct

---

## Step-by-Step Test

### 1. Start Backend
```bash
cd server
npm run dev
```

**Wait for:**
```
Connected to MongoDB
Server running on port 5000
```

### 2. Test Backend
```bash
curl http://localhost:5000/api/health
```

**Should return:**
```json
{"status":"ok","message":"FindTutor API is running"}
```

### 3. Start Frontend
```bash
cd client
npm run dev
```

**Wait for:**
```
➜  Local:   http://localhost:3000/
```

### 4. Open Browser
Go to: http://localhost:3000

### 5. Login as Family
- If you don't have a family account, register one
- Role must be "Family"

### 6. Go to Post Job
Click "Post Job" in navigation or go to: http://localhost:3000/jobs/post

### 7. Fill Form
- **Title:** Math Tutor Needed
- **Description:** Looking for experienced math tutor
- **Grade:** High School (9-12)
- **Subjects:** Add "Mathematics" (click Add button)
- **Location Type:** Online
- Fill other fields as desired

### 8. Submit
Click "Post Job"

### 9. Check Result
**Success:**
- Green message: "Job posted successfully!"
- Redirects to share page

**Failure:**
- Red error message
- Check browser console (F12)
- Check server logs

---

## Debug Checklist

- [ ] Backend running on port 5000
- [ ] Frontend running on port 3000
- [ ] MongoDB connected (check server logs)
- [ ] Logged in as "family" role
- [ ] At least one subject added
- [ ] All required fields filled
- [ ] No errors in browser console
- [ ] No errors in server logs
- [ ] API health check passes

---

## Test API Directly

### Test with curl:

```bash
# Get auth token first (login)
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"family@example.com","password":"password123"}'

# Copy the token from response

# Create job
curl -X POST http://localhost:5000/api/jobs \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN_HERE" \
  -d '{
    "title": "Test Job",
    "description": "Test description",
    "subjects": ["Math"],
    "grade": "High School (9-12)",
    "location": {"type": "online"}
  }'
```

**If this works:**
- Backend is fine
- Issue is in frontend

**If this fails:**
- Backend has issues
- Check server logs
- Check authentication

---

## Still Not Working?

### Collect Information:

1. **Server logs** (copy from terminal)
2. **Browser console errors** (F12 → Console)
3. **Network tab** (F12 → Network → look for failed requests)
4. **User role** (from dashboard)
5. **MongoDB connection status** (from server logs)

### Check These Files:

1. `server/.env` - Environment variables
2. `server/index.js` - Server configuration
3. `server/routes/jobs.js` - Job routes
4. `client/vite.config.js` - Proxy configuration
5. `client/src/pages/PostJob.jsx` - Job posting form

---

## Quick Fixes

### Reset Everything:

```bash
# Stop all servers (Ctrl+C)

# Backend
cd server
rm -rf node_modules
npm install
npm run dev

# Frontend (in new terminal)
cd client
rm -rf node_modules
npm install
npm run dev
```

### Clear Browser Cache:

1. Open DevTools (F12)
2. Right-click refresh button
3. Select "Empty Cache and Hard Reload"

### Check Environment:

```bash
# Backend
cd server
cat .env  # Check all variables are set

# Frontend
cd client
cat vite.config.js  # Check proxy is configured
```

---

## Success Indicators

**When job posting works, you'll see:**

1. **Browser:**
   - Green success message
   - Redirect to share page
   - Job appears in "My Jobs"

2. **Server logs:**
   ```
   Creating job with data: { ... }
   User: 507f1f77bcf86cd799439011
   Job created successfully: 507f191e810c19729de860ea
   ```

3. **Database:**
   - New job document in MongoDB
   - Job has correct family ID
   - Job status is "open"

---

**If you've tried everything and it still doesn't work, share:**
1. Server logs (full output)
2. Browser console errors
3. Network tab (failed requests)
4. Your user role
5. Steps you've tried
