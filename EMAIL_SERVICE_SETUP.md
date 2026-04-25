# Email Service Setup Guide - Gmail App Password

## 🎯 Quick Setup (5 Minutes)

You need to set up Gmail to send OTP emails. Here's how:

---

## Option 1: Gmail App Password (Recommended - FREE)

### Step 1: Enable 2-Factor Authentication

1. **Go to your Google Account:**
   - Visit: https://myaccount.google.com/
   - Login with your Gmail account

2. **Go to Security:**
   - Click "Security" in the left sidebar
   - Or visit: https://myaccount.google.com/security

3. **Enable 2-Step Verification:**
   - Scroll down to "How you sign in to Google"
   - Click "2-Step Verification"
   - Click "Get Started"
   - Follow the prompts to set up (use your phone number)
   - **Important:** You MUST enable 2FA to create App Passwords

---

### Step 2: Create App Password

1. **Go back to Security page:**
   - https://myaccount.google.com/security

2. **Find App Passwords:**
   - Scroll to "How you sign in to Google"
   - Click "2-Step Verification"
   - Scroll down and click "App passwords"
   - Or direct link: https://myaccount.google.com/apppasswords

3. **Create New App Password:**
   - Select app: **Mail**
   - Select device: **Other (Custom name)**
   - Enter name: **FindTutor**
   - Click "Generate"

4. **Copy the 16-character password:**
   ```
   Example: abcd efgh ijkl mnop
   (Remove spaces when copying)
   ```
   - **IMPORTANT:** Save this password! You won't see it again.

---

### Step 3: Update Your .env File

1. **Open:** `server/.env`

2. **Replace these lines:**
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-email@gmail.com
   EMAIL_PASSWORD=your-app-password
   EMAIL_FROM=FindTutor <noreply@findtutor.com>
   ```

3. **With your actual credentials:**
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=yourgmail@gmail.com
   EMAIL_PASSWORD=abcdefghijklmnop
   EMAIL_FROM=FindTutor <yourgmail@gmail.com>
   ```

   **Example:**
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=john.doe@gmail.com
   EMAIL_PASSWORD=xyzw abcd efgh ijkl
   EMAIL_FROM=FindTutor <john.doe@gmail.com>
   ```

4. **Save the file**

---

### Step 4: Restart Your Server

```bash
# Stop the server (Ctrl+C in terminal)
cd server
npm run dev
```

---

### Step 5: Test It!

1. **Go to:** http://localhost:3000/register

2. **Register with a real email address**

3. **Check your email inbox** for the OTP

4. **Enter the OTP** to verify

✅ **It should work now!**

---

## 🔍 Troubleshooting

### "Invalid credentials" or "Authentication failed"

**Cause:** Wrong email or app password

**Solution:**
1. Double-check your email address in `.env`
2. Make sure you copied the App Password correctly (no spaces)
3. Make sure 2FA is enabled on your Google account
4. Try generating a new App Password

---

### "Less secure app access"

**Cause:** Google blocked the login

**Solution:**
- Don't use your regular Gmail password
- Use App Password instead (see Step 2 above)
- App Passwords bypass "less secure app" restrictions

---

### Still not working?

**Check these:**

1. **2FA is enabled:**
   - Go to: https://myaccount.google.com/security
   - Verify "2-Step Verification" is ON

2. **App Password is correct:**
   - 16 characters
   - No spaces
   - All lowercase

3. **Email is correct:**
   - Must be a Gmail address
   - Must match the account where you created App Password

4. **Server restarted:**
   - Stop server (Ctrl+C)
   - Start again: `npm run dev`

5. **Check server logs:**
   - Look for email-related errors
   - Should see: "Verification email sent to: ..."

---

## 📧 What Your .env Should Look Like

```env
PORT=5000
MONGODB_URI=mongodb+srv://merhawiluel20_db_user:6NW921mpS84K0Gfv@cluster0.tcjy2fk.mongodb.net/findtutor?retryWrites=true&w=majority&family=4
JWT_SECRET=findtutor_super_secret_key_change_this_in_production_2024
JWT_EXPIRE=7d
NODE_ENV=development
UPLOAD_PATH=./uploads
MAX_FILE_SIZE=5242880

# Email Configuration - UPDATE THESE!
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-actual-email@gmail.com
EMAIL_PASSWORD=your-16-char-app-password
EMAIL_FROM=FindTutor <your-actual-email@gmail.com>
FRONTEND_URL=http://localhost:3000

# Email Verification API (Optional)
ABSTRACT_API_KEY=
```

---

## 🎯 Quick Checklist

- [ ] Gmail account ready
- [ ] 2-Factor Authentication enabled
- [ ] App Password created (16 characters)
- [ ] App Password copied (no spaces)
- [ ] Updated `server/.env` with:
  - [ ] EMAIL_USER=your-gmail@gmail.com
  - [ ] EMAIL_PASSWORD=your-app-password
  - [ ] EMAIL_FROM=FindTutor <your-gmail@gmail.com>
- [ ] Saved `.env` file
- [ ] Restarted server
- [ ] Tested registration

---

## 🔐 Security Notes

### ✅ Safe to Use:
- App Passwords are designed for this purpose
- They're separate from your main Gmail password
- You can revoke them anytime
- They only work for the specific app

### 🚫 Never Share:
- Your App Password
- Your main Gmail password
- Your `.env` file

### 💡 Best Practices:
- Use a dedicated Gmail account for your app
- Don't use your personal Gmail
- Create a new Gmail like: `findtutor.app@gmail.com`
- Revoke App Passwords you're not using

---

## 🆓 Alternative Free Options

### Option 2: Mailtrap (Testing Only)

**Best for:** Development/Testing
**Free Tier:** Unlimited emails (but they don't actually send)

1. Sign up: https://mailtrap.io/
2. Get SMTP credentials
3. Update `.env`:
   ```env
   EMAIL_HOST=smtp.mailtrap.io
   EMAIL_PORT=2525
   EMAIL_USER=your-mailtrap-username
   EMAIL_PASSWORD=your-mailtrap-password
   ```

**Note:** Emails won't actually be delivered, but you can see them in Mailtrap inbox.

---

### Option 3: SendGrid (Production)

**Best for:** Production use
**Free Tier:** 100 emails/day

1. Sign up: https://sendgrid.com/
2. Create API key
3. Install: `npm install @sendgrid/mail`
4. Update code to use SendGrid API

---

### Option 4: Resend (Modern)

**Best for:** Modern apps
**Free Tier:** 100 emails/day

1. Sign up: https://resend.com/
2. Get API key
3. Install: `npm install resend`
4. Update code to use Resend API

---

## 📝 Summary

**For now, use Gmail App Password:**

1. ✅ Enable 2FA on your Gmail
2. ✅ Create App Password
3. ✅ Update `server/.env` with credentials
4. ✅ Restart server
5. ✅ Test registration

**It's free, easy, and works perfectly for development!**

---

## 🆘 Need Help?

After you set up Gmail App Password:

1. Share the error message (if any)
2. Check server logs
3. Verify `.env` is updated
4. Make sure server restarted

**Once you give me your Gmail credentials (email + app password), I'll update the .env file for you!**

---

## 🎬 Video Tutorial

If you prefer video instructions:
- Search YouTube: "Gmail App Password setup"
- Or: "How to create Gmail App Password for nodemailer"

---

**Ready to set it up? Follow the steps above and let me know when you have your App Password!**
