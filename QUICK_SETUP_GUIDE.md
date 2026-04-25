# Quick Setup Guide - Email Verification

## Problem You're Facing
Fake emails like `fake123@gmail.com` pass format validation but don't actually exist. They're getting saved to the database before being verified.

## Why This Happens
The email verification API integration is already implemented in your code, but it needs an API key to work. Without the API key, the system falls back to basic verification which is less accurate.

## Solution: Add Abstract API Key (5 Minutes)

### Step 1: Get Free API Key
1. Go to: https://www.abstractapi.com/api/email-verification-validation-api
2. Click "Get Started Free" (100 free verifications/month)
3. Sign up with your email
4. Copy your API key (looks like: `abc123def456...`)

### Step 2: Add to .env File
1. Open `server/.env`
2. Find the line: `ABSTRACT_API_KEY=`
3. Paste your key: `ABSTRACT_API_KEY=abc123def456...`
4. Save the file

### Step 3: Restart Server
```bash
# Stop the server (Ctrl+C in terminal)
# Then restart:
cd server
npm run dev
```

### Step 4: Test It
Try registering with these emails:

❌ **Will be BLOCKED:**
- `fake123@gmail.com` (doesn't exist)
- `test@tempmail.com` (disposable)
- `nonexistent@gmail.com` (doesn't exist)

✅ **Will WORK:**
- Your real Gmail account
- Your real Yahoo account
- Any valid, existing email

## How It Works Now

### Current Flow (WITH API Key):
```
User enters email
    ↓
Abstract API checks if email exists ✅
    ↓
Email doesn't exist? → ❌ BLOCKED (no database entry)
    ↓
Disposable email? → ❌ BLOCKED (no database entry)
    ↓
User already exists? → ❌ "Account already exists"
    ↓
Send verification email
    ↓
✅ Create account (only if email sent successfully)
```

### What Gets Checked:
1. ✅ Email format (basic validation)
2. ✅ Email actually exists (API check)
3. ✅ Not a disposable email (tempmail, etc.)
4. ✅ Email quality score (0-1, must be >0.7)
5. ✅ Can receive emails (deliverability check)
6. ✅ Not a role email (info@, admin@)

## Verification in Action

### Server Logs (You'll See):
```
Verifying email with API: user@example.com
Abstract API response: { deliverability: 'DELIVERABLE', quality_score: 0.95 }
Email verification passed: Email verified successfully
Sending verification email to: user@example.com
User created successfully: 507f1f77bcf86cd799439011
```

### For Fake Emails:
```
Verifying email with API: fake123@gmail.com
Abstract API response: { deliverability: 'UNDELIVERABLE' }
Email verification failed: This email address does not exist or cannot receive emails
```

## Cost & Limits

**Free Tier:**
- 100 verifications per month
- Perfect for testing and small projects
- No credit card required

**If You Need More:**
- $9/month = 5,000 verifications
- $49/month = 50,000 verifications

**For Now:** Free tier is enough. You can upgrade later if needed.

## Troubleshooting

### "Registration failed" for valid emails
- Check API key is correct in `.env`
- Check you haven't exceeded 100/month limit
- Check internet connection
- View server logs for error details

### API not working
- System automatically falls back to basic verification
- Check server logs: "No API key configured, using basic verification"
- Add API key and restart server

### Still seeing fake emails
- Verify API key is in `.env` file
- Verify server was restarted after adding key
- Check server logs to confirm API is being called

## Alternative APIs (If You Prefer)

### Hunter.io
- 50 free verifications/month
- Sign up: https://hunter.io/email-verifier
- Add to `.env`: `HUNTER_API_KEY=your_key`

### ZeroBounce
- 100 free verifications/month
- Sign up: https://www.zerobounce.net/
- Add to `.env`: `ZEROBOUNCE_API_KEY=your_key`

**Note:** Only use ONE API at a time. Abstract API is recommended for best accuracy.

## Job Posting Issue

If job posting is not working, check:

1. **User is logged in as family:**
   - Only family role can post jobs
   - Check user role in dashboard

2. **Server is running:**
   ```bash
   cd server
   npm run dev
   ```

3. **Check browser console for errors:**
   - Open DevTools (F12)
   - Go to Console tab
   - Try posting a job
   - Look for error messages

4. **Check server logs:**
   - Look for "Creating job with data:" message
   - Look for any error messages

5. **Test the API directly:**
   ```bash
   # Check if server is running
   curl http://localhost:5000/api/health
   ```

## Next Steps

1. ✅ Get Abstract API key (5 minutes)
2. ✅ Add to `server/.env`
3. ✅ Restart server
4. ✅ Test with fake email (should be blocked)
5. ✅ Test with real email (should work)
6. ✅ Test job posting (if still having issues)

## Need Help?

If you're still having issues:
1. Share the server logs (terminal output)
2. Share any error messages from browser console
3. Confirm API key is in `.env` file
4. Confirm server was restarted

---

**Summary:** Your email verification is already implemented and working. You just need to add the API key to make it fully effective at blocking fake emails.
