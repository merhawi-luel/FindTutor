const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { body, validationResult } = require('express-validator');
const { sendVerificationEmail, sendPasswordResetEmail, sendWelcomeEmail } = require('../utils/email');
const { verifyEmailWithAPI } = require('../utils/emailVerification');
const { 
  generateOTP, 
  checkRateLimit, 
  checkAttemptLimit,
  updateRateLimitCounters,
  updateAttemptCounters,
  resetOTPFields
} = require('../utils/otp');

const router = express.Router();

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

// Register
router.post('/register', [
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('role').isIn(['tutor', 'family', 'agency']),
  body('profile.firstName').notEmpty().trim(),
  body('profile.lastName').notEmpty().trim()
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { email, password, role, profile } = req.body;

    // Step 1: Verify email exists and is valid using API
    console.log('Verifying email with API:', email);
    const emailCheck = await verifyEmailWithAPI(email);
    
    if (!emailCheck.valid) {
      console.log('Email verification failed:', emailCheck.reason);
      return res.status(400).json({ 
        error: emailCheck.reason,
        suggestion: emailCheck.suggestion 
      });
    }

    console.log('Email verification passed:', emailCheck.reason);

    // Step 2: Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ error: 'An account with this email already exists' });
    }

    // Step 3: Generate OTP with 5-minute expiration
    const otp = generateOTP();
    const otpExpires = Date.now() + 5 * 60 * 1000; // 5 minutes

    // Step 4: Try to send verification email BEFORE creating user
    console.log('Sending verification OTP to:', email);
    const emailSent = await sendVerificationEmail(email, otp, profile.firstName);
    
    if (!emailSent) {
      return res.status(400).json({ 
        error: 'Unable to send verification email. Please configure email service in server/.env file. See EMAIL_SERVICE_SETUP.md for instructions.' 
      });
    }

    // Step 5: Only create user if email was sent successfully
    const user = await User.create({ 
      email, 
      password, 
      role, 
      profile,
      emailVerificationToken: otp,
      emailVerificationExpires: otpExpires,
      emailVerificationRequestCount: 1,
      emailVerificationLastRequest: Date.now()
    });

    console.log('User created successfully:', user._id);

    const token = generateToken(user._id);

    res.status(201).json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        profile: user.profile,
        emailVerified: user.emailVerified
      },
      message: 'Registration successful! Please check your email for a 6-digit OTP (expires in 5 minutes).'
    });
  } catch (error) {
    console.error('Registration error:', error);
    res.status(500).json({ error: 'Registration failed. Please try again.' });
  }
});

// Verify email with OTP
router.post('/verify-email', async (req, res) => {
  try {
    const { email, otp } = req.body;

    if (!email || !otp) {
      return res.status(400).json({ error: 'Email and OTP are required' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.emailVerified) {
      return res.status(400).json({ error: 'Email already verified' });
    }

    // Check if OTP exists
    if (!user.emailVerificationToken) {
      return res.status(400).json({ error: 'No OTP found. Please request a new one.' });
    }

    // Check if OTP expired
    if (Date.now() > user.emailVerificationExpires) {
      return res.status(400).json({ error: 'OTP expired. Please request a new one.' });
    }

    // Check attempt limit
    const attemptCheck = checkAttemptLimit(user, 'verification');
    if (!attemptCheck.allowed) {
      return res.status(429).json({ error: attemptCheck.message });
    }

    // Verify OTP
    if (user.emailVerificationToken !== otp.trim()) {
      // Update failed attempt counter
      updateAttemptCounters(user, 'verification', false);
      await user.save();

      const remaining = attemptCheck.remainingAttempts - 1;
      return res.status(400).json({ 
        error: 'Invalid OTP',
        remainingAttempts: remaining,
        message: remaining > 0 
          ? `Invalid OTP. ${remaining} attempt${remaining > 1 ? 's' : ''} remaining.`
          : 'Too many failed attempts. Please request a new OTP.'
      });
    }

    // OTP is valid - verify email
    user.emailVerified = true;
    resetOTPFields(user, 'verification');
    await user.save();

    // Send welcome email
    await sendWelcomeEmail(user.email, user.profile.firstName, user.role);

    res.json({ 
      message: 'Email verified successfully!',
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        profile: user.profile,
        emailVerified: user.emailVerified
      }
    });
  } catch (error) {
    console.error('Email verification error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Resend verification OTP with rate limiting
router.post('/resend-verification', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    if (user.emailVerified) {
      return res.status(400).json({ error: 'Email already verified' });
    }

    // Check rate limit (max 3 requests per 15 minutes)
    const rateCheck = checkRateLimit(user, 'verification');
    if (!rateCheck.allowed) {
      return res.status(429).json({ error: rateCheck.message });
    }

    // Generate new OTP with 5-minute expiration
    const otp = generateOTP();
    const otpExpires = Date.now() + 5 * 60 * 1000;

    user.emailVerificationToken = otp;
    user.emailVerificationExpires = otpExpires;
    user.emailVerificationAttempts = 0; // Reset attempts
    user.emailVerificationLastAttempt = undefined;
    
    // Update rate limit counters
    updateRateLimitCounters(user, 'verification');
    
    await user.save();

    // Send verification email
    await sendVerificationEmail(email, otp, user.profile.firstName);

    const requestsRemaining = 3 - (rateCheck.requestCount + 1);
    res.json({ 
      message: 'Verification OTP sent! Check your email (expires in 5 minutes).',
      requestsRemaining
    });
  } catch (error) {
    console.error('Resend verification error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Forgot password - send OTP with rate limiting
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ error: 'No account found with that email' });
    }

    // Check rate limit (max 3 requests per 15 minutes)
    const rateCheck = checkRateLimit(user, 'reset');
    if (!rateCheck.allowed) {
      return res.status(429).json({ error: rateCheck.message });
    }

    // Generate 6-digit OTP with 5-minute expiration
    const otp = generateOTP();
    const otpExpires = Date.now() + 5 * 60 * 1000;

    user.passwordResetToken = otp;
    user.passwordResetExpires = otpExpires;
    user.passwordResetAttempts = 0; // Reset attempts
    user.passwordResetLastAttempt = undefined;
    
    // Update rate limit counters
    updateRateLimitCounters(user, 'reset');
    
    await user.save();

    // Send reset email
    await sendPasswordResetEmail(email, otp, user.profile.firstName);

    const requestsRemaining = 3 - (rateCheck.requestCount + 1);
    res.json({ 
      message: 'Password reset OTP sent to your email (expires in 5 minutes)',
      requestsRemaining
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Reset password with OTP and attempt limiting
router.post('/reset-password', async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    if (!email || !otp || !newPassword) {
      return res.status(400).json({ error: 'Email, OTP, and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ error: 'Password must be at least 6 characters' });
    }

    const user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Check if OTP exists
    if (!user.passwordResetToken) {
      return res.status(400).json({ error: 'No OTP found. Please request a new one.' });
    }

    // Check if OTP expired
    if (Date.now() > user.passwordResetExpires) {
      return res.status(400).json({ error: 'OTP expired. Please request a new one.' });
    }

    // Check attempt limit
    const attemptCheck = checkAttemptLimit(user, 'reset');
    if (!attemptCheck.allowed) {
      return res.status(429).json({ error: attemptCheck.message });
    }

    // Verify OTP
    if (user.passwordResetToken !== otp.trim()) {
      // Update failed attempt counter
      updateAttemptCounters(user, 'reset', false);
      await user.save();

      const remaining = attemptCheck.remainingAttempts - 1;
      return res.status(400).json({ 
        error: 'Invalid OTP',
        remainingAttempts: remaining,
        message: remaining > 0 
          ? `Invalid OTP. ${remaining} attempt${remaining > 1 ? 's' : ''} remaining.`
          : 'Too many failed attempts. Please request a new OTP.'
      });
    }

    // OTP is valid - reset password
    user.password = newPassword;
    resetOTPFields(user, 'reset');
    await user.save();

    res.json({ message: 'Password reset successful! You can now login with your new password.' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'Please provide email and password' });
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = generateToken(user._id);

    res.json({
      token,
      user: {
        id: user._id,
        email: user.email,
        role: user.role,
        profile: user.profile,
        emailVerified: user.emailVerified
      }
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
