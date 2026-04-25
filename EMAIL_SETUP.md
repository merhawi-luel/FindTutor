# Email Authentication Setup Guide

## Features Implemented

✅ **Email Verification**
- 6-digit PIN sent to email upon registration
- Users must verify email before full access
- Resend verification option available

✅ **Password Reset**
- Forgot password functionality
- 6-digit PIN sent to email (expires in 15 minutes)
- Secure password reset process

✅ **Email Validation**
- Ensures users provide real, working email addresses
- Prevents fake accounts

## Setup Instructions

### Option 1: Gmail (Recommended for Testing)

1. **Enable 2-Factor Authentication** on your Gmail account
   - Go to https://myaccount.google.com/security
   - Enable 2-Step Verification

2. **Generate App Password**
   - Go to https://myaccount.google.com/apppasswords
   - Select "Mail" and "Other (Custom name)"
   - Name it "FindTutor"
   - Copy the 16-character password

3. **Update `.env` file:**
   ```env
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   EMAIL_USER=your-gmail@gmail.com
   EMAIL_PASSWORD=your-16-char-app-password
   EMAIL_FROM=FindTutor <your-gmail@gmail.com>
   FRONTEND_URL=http://localhost:3000
   ```

### Option 2: Other Email Services

**SendGrid:**
```env
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USER=apikey
EMAIL_PASSWORD=your-sendgrid-api-key
EMAIL_FROM=FindTutor <noreply@yourdomain.com>
```

**Mailgun:**
```env
EMAIL_HOST=smtp.mailgun.org
EMAIL_PORT=587
EMAIL_USER=your-mailgun-username
EMAIL_PASSWORD=your-mailgun-password
EMAIL_FROM=FindTutor <noreply@yourdomain.com>
```

**Outlook/Hotmail:**
```env
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_USER=your-email@outlook.com
EMAIL_PASSWORD=your-password
EMAIL_FROM=FindTutor <your-email@outlook.com>
```

## How It Works

### Registration Flow:
1. User registers → Account created
2. 6-digit PIN generated and sent to email
3. User redirected to verification page
4. User enters PIN → Email verified
5. Welcome email sent
6. Full access granted

### Password Reset Flow:
1. User clicks "Forgot Password"
2. Enters email address
3. 6-digit PIN sent to email (expires in 15 minutes)
4. User enters PIN and new password
5. Password updated
6. User can login with new password

## Testing Without Email

For development/testing without email setup:

1. Check server console logs - PINs are logged there
2. Or temporarily disable email verification:
   - In `server/routes/auth.js`, set `emailVerified: true` on registration
   - Comment out email sending functions

## Email Templates

The system sends 3 types of emails:

1. **Verification Email**
   - Subject: "Verify Your Email - FindTutor"
   - Contains 6-digit PIN
   - Valid for 24 hours

2. **Password Reset Email**
   - Subject: "Password Reset Request - FindTutor"
   - Contains 6-digit PIN
   - Valid for 15 minutes

3. **Welcome Email**
   - Subject: "Welcome to FindTutor!"
   - Sent after email verification
   - Role-specific content

## Security Features

- ✅ PINs expire after set time
- ✅ Passwords hashed with bcrypt
- ✅ Email verification required
- ✅ Rate limiting recommended (add later)
- ✅ Secure token generation

## Troubleshooting

**Emails not sending?**
- Check EMAIL_* variables in `.env`
- Verify Gmail app password is correct
- Check server console for error messages
- Ensure port 587 is not blocked by firewall

**PIN not working?**
- Check if PIN expired
- Verify correct email address
- Try resending verification email

**Gmail blocking emails?**
- Enable "Less secure app access" (not recommended)
- Use App Password instead (recommended)
- Check Gmail security settings

## Production Recommendations

1. Use a professional email service (SendGrid, Mailgun, AWS SES)
2. Set up SPF, DKIM, and DMARC records
3. Use a custom domain for emails
4. Implement rate limiting
5. Add email queue system (Bull, Bee-Queue)
6. Monitor email delivery rates
7. Set up bounce handling

## API Endpoints

```
POST /api/auth/register - Register with email verification
POST /api/auth/verify-email - Verify email with PIN
POST /api/auth/resend-verification - Resend verification email
POST /api/auth/forgot-password - Request password reset PIN
POST /api/auth/reset-password - Reset password with PIN
POST /api/auth/login - Login (works with/without verification)
```

## Frontend Pages

- `/register` - Registration form
- `/verify-email` - Email verification page
- `/verify-email/:token` - Direct verification with token
- `/forgot-password` - Password reset request
- `/login` - Login with "Forgot Password" link
