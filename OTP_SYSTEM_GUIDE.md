# OTP Verification System - Complete Guide

## ✅ Implementation Complete

Your FindTutor platform now has a **secure OTP (One-Time Password) verification system** with:

- ✅ **5-minute OTP expiration** (instead of 24 hours)
- ✅ **Rate limiting** (max 3 OTP requests per 15 minutes)
- ✅ **Attempt limiting** (max 5 verification tries per OTP)
- ✅ **Secure OTP generation** using crypto.randomBytes
- ✅ **Real-time countdown timers** on frontend
- ✅ **Remaining attempts display**
- ✅ **Automatic cleanup** of expired OTPs

---

## 🎯 Features

### Email Verification OTP
- **Expiration:** 5 minutes
- **Max Attempts:** 5 per OTP
- **Rate Limit:** 3 requests per 15 minutes
- **Use Case:** Verify email after registration

### Password Reset OTP
- **Expiration:** 5 minutes
- **Max Attempts:** 5 per OTP
- **Rate Limit:** 3 requests per 15 minutes
- **Use Case:** Reset forgotten password

---

## 🔐 Security Features

### 1. Secure OTP Generation
```javascript
// Uses crypto.randomBytes for cryptographically secure random numbers
const buffer = crypto.randomBytes(3);
const num = buffer.readUIntBE(0, 3);
const otp = (num % 900000 + 100000).toString(); // Always 6 digits
```

### 2. Rate Limiting
- **Window:** 15 minutes
- **Max Requests:** 3 per window
- **Prevents:** Spam and abuse
- **Resets:** After 15 minutes

### 3. Attempt Limiting
- **Max Attempts:** 5 per OTP
- **Prevents:** Brute force attacks
- **Resets:** When new OTP is requested

### 4. Time-Based Expiration
- **Duration:** 5 minutes
- **Countdown:** Displayed to user
- **Auto-Cleanup:** Expired OTPs are rejected

---

## 📊 Database Schema Updates

### User Model - New Fields
```javascript
{
  // Email Verification
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  emailVerificationAttempts: Number (default: 0),
  emailVerificationLastAttempt: Date,
  emailVerificationRequestCount: Number (default: 0),
  emailVerificationLastRequest: Date,
  
  // Password Reset
  passwordResetToken: String,
  passwordResetExpires: Date,
  passwordResetAttempts: Number (default: 0),
  passwordResetLastAttempt: Date,
  passwordResetRequestCount: Number (default: 0),
  passwordResetLastRequest: Date
}
```

---

## 🔄 User Flows

### Email Verification Flow

```
1. User Registers
   ↓
2. System generates 6-digit OTP
   ↓
3. OTP expires in 5 minutes
   ↓
4. Email sent with OTP
   ↓
5. User enters OTP
   ↓
6. System checks:
   - OTP exists?
   - OTP not expired?
   - Attempts < 5?
   - OTP matches?
   ↓
7a. ✅ Valid → Email verified
7b. ❌ Invalid → Attempt counter++
7c. ⏰ Expired → Request new OTP
7d. 🚫 Too many attempts → Request new OTP
```

### Password Reset Flow

```
1. User clicks "Forgot Password"
   ↓
2. Enters email address
   ↓
3. System checks rate limit
   ↓
4. Generates 6-digit OTP (5 min expiry)
   ↓
5. Sends OTP via email
   ↓
6. User enters OTP + new password
   ↓
7. System validates OTP
   ↓
8a. ✅ Valid → Password reset
8b. ❌ Invalid → Show remaining attempts
8c. ⏰ Expired → Request new OTP
```

---

## 🛠️ API Endpoints

### 1. Register (Sends OTP)
```
POST /api/auth/register

Body:
{
  "email": "user@example.com",
  "password": "password123",
  "role": "tutor",
  "profile": {
    "firstName": "John",
    "lastName": "Doe"
  }
}

Response:
{
  "token": "jwt_token",
  "user": {...},
  "message": "Registration successful! Please check your email for a 6-digit OTP (expires in 5 minutes)."
}
```

### 2. Verify Email OTP
```
POST /api/auth/verify-email

Body:
{
  "email": "user@example.com",
  "otp": "123456"
}

Success Response:
{
  "message": "Email verified successfully!",
  "user": {...}
}

Error Responses:
{
  "error": "Invalid OTP",
  "remainingAttempts": 4,
  "message": "Invalid OTP. 4 attempts remaining."
}

{
  "error": "OTP expired. Please request a new one."
}

{
  "error": "Too many failed attempts. Please request a new OTP."
}
```

### 3. Resend Verification OTP
```
POST /api/auth/resend-verification

Body:
{
  "email": "user@example.com"
}

Success Response:
{
  "message": "Verification OTP sent! Check your email (expires in 5 minutes).",
  "requestsRemaining": 2
}

Rate Limit Error:
{
  "error": "Too many requests. Please try again in 12 minutes."
}
```

### 4. Forgot Password (Send OTP)
```
POST /api/auth/forgot-password

Body:
{
  "email": "user@example.com"
}

Response:
{
  "message": "Password reset OTP sent to your email (expires in 5 minutes)",
  "requestsRemaining": 2
}
```

### 5. Reset Password with OTP
```
POST /api/auth/reset-password

Body:
{
  "email": "user@example.com",
  "otp": "123456",
  "newPassword": "newpassword123"
}

Success:
{
  "message": "Password reset successful! You can now login with your new password."
}

Error:
{
  "error": "Invalid OTP",
  "remainingAttempts": 3,
  "message": "Invalid OTP. 3 attempts remaining."
}
```

---

## 🎨 Frontend Features

### VerifyEmail Page
- ✅ 6-digit OTP input (numeric only)
- ✅ Real-time countdown timer (5:00 → 0:00)
- ✅ Remaining attempts display
- ✅ Resend OTP button
- ✅ Auto-disable when expired
- ✅ Visual feedback (red timer when < 1 min)

### ForgotPassword Page
- ✅ Two-step process (email → OTP + password)
- ✅ Countdown timer
- ✅ Remaining attempts tracker
- ✅ Resend OTP functionality
- ✅ Password confirmation
- ✅ Security info display

---

## 📧 Email Templates

### Verification Email
```html
Subject: Verify Your Email - FindTutor

Your verification code:
[123456]

⏰ This OTP will expire in 5 minutes.

[Verify Email Button]
```

### Password Reset Email
```html
Subject: Password Reset Request - FindTutor

Your password reset OTP:
[123456]

⏰ This OTP will expire in 5 minutes.

For security reasons, you have a maximum of 5 attempts.
```

---

## 🧪 Testing

### Test Email Verification

1. **Register new user:**
   ```bash
   POST /api/auth/register
   ```

2. **Check email for OTP** (6 digits)

3. **Verify with correct OTP:**
   ```bash
   POST /api/auth/verify-email
   Body: { "email": "...", "otp": "123456" }
   ```

4. **Test invalid OTP:**
   - Should show remaining attempts
   - After 5 attempts, should require new OTP

5. **Test expiration:**
   - Wait 5 minutes
   - Try to verify
   - Should show "OTP expired"

6. **Test rate limiting:**
   - Request OTP 3 times quickly
   - 4th request should be blocked
   - Wait 15 minutes, should work again

### Test Password Reset

1. **Request reset:**
   ```bash
   POST /api/auth/forgot-password
   Body: { "email": "user@example.com" }
   ```

2. **Check email for OTP**

3. **Reset password:**
   ```bash
   POST /api/auth/reset-password
   Body: {
     "email": "user@example.com",
     "otp": "123456",
     "newPassword": "newpass123"
   }
   ```

4. **Test attempt limiting** (same as verification)

---

## 🔧 Configuration

### Environment Variables
```env
# No new variables needed!
# Uses existing email configuration
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_USER=your-email@gmail.com
EMAIL_PASSWORD=your-app-password
```

### Customization Options

**Change OTP expiration time:**
```javascript
// server/routes/auth.js
const otpExpires = Date.now() + 5 * 60 * 1000; // 5 minutes
// Change to: 10 * 60 * 1000 for 10 minutes
```

**Change rate limit:**
```javascript
// server/utils/otp.js
const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
const MAX_REQUESTS = 3; // 3 requests
```

**Change attempt limit:**
```javascript
// server/utils/otp.js
const MAX_ATTEMPTS = 5; // 5 attempts
```

---

## 📊 Monitoring & Analytics

### Track OTP Usage
```javascript
// Add logging in server/utils/otp.js
console.log('OTP generated for:', email);
console.log('OTP verified successfully:', email);
console.log('Failed OTP attempt:', email, 'remaining:', remaining);
console.log('Rate limit exceeded:', email);
```

### Metrics to Monitor
- OTP generation rate
- Verification success rate
- Failed attempt rate
- Rate limit hits
- Average time to verify

---

## 🚨 Error Handling

### Common Errors & Solutions

**"OTP expired"**
- **Cause:** More than 5 minutes passed
- **Solution:** Click "Resend OTP"

**"Too many failed attempts"**
- **Cause:** Entered wrong OTP 5 times
- **Solution:** Request new OTP

**"Too many requests"**
- **Cause:** Requested OTP more than 3 times in 15 minutes
- **Solution:** Wait for cooldown period

**"No OTP found"**
- **Cause:** OTP was never generated or already used
- **Solution:** Request new OTP

---

## 🔒 Security Best Practices

### ✅ Implemented
- Cryptographically secure OTP generation
- Time-based expiration
- Attempt limiting
- Rate limiting
- OTP cleanup after use
- Email validation before sending

### 🔮 Future Enhancements
- Hash OTPs before storing in database
- Add IP-based rate limiting
- Implement CAPTCHA after failed attempts
- Add SMS OTP as backup
- Log all OTP activities for audit
- Add 2FA support

---

## 📝 Files Modified/Created

### Backend
- ✅ `server/models/User.js` - Added OTP tracking fields
- ✅ `server/utils/otp.js` - NEW: OTP generation & validation
- ✅ `server/routes/auth.js` - Updated with OTP logic
- ✅ `server/utils/email.js` - Updated email templates

### Frontend
- ✅ `client/src/pages/VerifyEmail.jsx` - Added timer & attempts
- ✅ `client/src/pages/ForgotPassword.jsx` - Added timer & attempts

---

## 🎉 Summary

Your OTP system is now **production-ready** with:

✅ **5-minute expiration** - Fast and secure
✅ **Rate limiting** - Prevents abuse
✅ **Attempt limiting** - Stops brute force
✅ **Real-time feedback** - Great UX
✅ **Secure generation** - Crypto-based
✅ **Auto-cleanup** - No manual intervention

**Next Steps:**
1. Test the system thoroughly
2. Configure email service (if not done)
3. Monitor OTP usage
4. Consider adding SMS backup
5. Implement OTP hashing for extra security

---

**Your OTP system is ready to use! 🚀**
