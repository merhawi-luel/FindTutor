const crypto = require('crypto');

/**
 * Generate a secure 6-digit OTP
 * @returns {string} 6-digit OTP as string
 */
exports.generateOTP = () => {
  const buffer = crypto.randomBytes(3);
  const num = buffer.readUIntBE(0, 3);
  const otp = (num % 900000 + 100000).toString();
  return otp;
};

/**
 * Check if rate limit is exceeded for OTP requests
 */
exports.checkRateLimit = (user, type) => {
  const now = Date.now();
  const RATE_LIMIT_WINDOW = 15 * 60 * 1000; // 15 minutes
  const MAX_REQUESTS = 3;

  let lastRequest, requestCount;

  if (type === 'verification') {
    lastRequest = user.emailVerificationLastRequest;
    requestCount = user.emailVerificationRequestCount || 0;
  } else if (type === 'reset') {
    lastRequest = user.passwordResetLastRequest;
    requestCount = user.passwordResetRequestCount || 0;
  }

  if (!lastRequest || (now - lastRequest.getTime()) > RATE_LIMIT_WINDOW) {
    return { allowed: true, remainingTime: 0, requestCount: 0 };
  }

  if (requestCount >= MAX_REQUESTS) {
    const remainingTime = Math.ceil((RATE_LIMIT_WINDOW - (now - lastRequest.getTime())) / 1000);
    return { 
      allowed: false, 
      remainingTime,
      message: `Too many requests. Please try again in ${Math.ceil(remainingTime / 60)} minutes.`
    };
  }

  return { allowed: true, remainingTime: 0, requestCount };
};

/**
 * Check if verification attempts limit is exceeded
 */
exports.checkAttemptLimit = (user, type) => {
  const MAX_ATTEMPTS = 5;
  const ATTEMPT_WINDOW = 15 * 60 * 1000;
  const now = Date.now();

  let attempts, lastAttempt, expiresAt;

  if (type === 'verification') {
    attempts = user.emailVerificationAttempts || 0;
    lastAttempt = user.emailVerificationLastAttempt;
    expiresAt = user.emailVerificationExpires;
  } else if (type === 'reset') {
    attempts = user.passwordResetAttempts || 0;
    lastAttempt = user.passwordResetLastAttempt;
    expiresAt = user.passwordResetExpires;
  }

  if (!expiresAt || now > expiresAt.getTime()) {
    return { allowed: true, remainingAttempts: MAX_ATTEMPTS, attempts: 0 };
  }

  if (!lastAttempt || (now - lastAttempt.getTime()) > ATTEMPT_WINDOW) {
    return { allowed: true, remainingAttempts: MAX_ATTEMPTS, attempts: 0 };
  }

  if (attempts >= MAX_ATTEMPTS) {
    return { 
      allowed: false, 
      remainingAttempts: 0,
      message: 'Too many failed attempts. Please request a new OTP.'
    };
  }

  return { allowed: true, remainingAttempts: MAX_ATTEMPTS - attempts, attempts };
};

/**
 * Update rate limit counters
 */
exports.updateRateLimitCounters = (user, type) => {
  const now = Date.now();
  const RATE_LIMIT_WINDOW = 15 * 60 * 1000;

  if (type === 'verification') {
    const lastRequest = user.emailVerificationLastRequest;
    if (!lastRequest || (now - lastRequest.getTime()) > RATE_LIMIT_WINDOW) {
      user.emailVerificationRequestCount = 1;
    } else {
      user.emailVerificationRequestCount = (user.emailVerificationRequestCount || 0) + 1;
    }
    user.emailVerificationLastRequest = now;
  } else if (type === 'reset') {
    const lastRequest = user.passwordResetLastRequest;
    if (!lastRequest || (now - lastRequest.getTime()) > RATE_LIMIT_WINDOW) {
      user.passwordResetRequestCount = 1;
    } else {
      user.passwordResetRequestCount = (user.passwordResetRequestCount || 0) + 1;
    }
    user.passwordResetLastRequest = now;
  }
};

/**
 * Update attempt counters
 */
exports.updateAttemptCounters = (user, type, success = false) => {
  const now = Date.now();

  if (type === 'verification') {
    if (success) {
      user.emailVerificationAttempts = 0;
      user.emailVerificationLastAttempt = undefined;
    } else {
      user.emailVerificationAttempts = (user.emailVerificationAttempts || 0) + 1;
      user.emailVerificationLastAttempt = now;
    }
  } else if (type === 'reset') {
    if (success) {
      user.passwordResetAttempts = 0;
      user.passwordResetLastAttempt = undefined;
    } else {
      user.passwordResetAttempts = (user.passwordResetAttempts || 0) + 1;
      user.passwordResetLastAttempt = now;
    }
  }
};

/**
 * Reset all OTP-related fields
 */
exports.resetOTPFields = (user, type) => {
  if (type === 'verification') {
    user.emailVerificationToken = undefined;
    user.emailVerificationExpires = undefined;
    user.emailVerificationAttempts = 0;
    user.emailVerificationLastAttempt = undefined;
  } else if (type === 'reset') {
    user.passwordResetToken = undefined;
    user.passwordResetExpires = undefined;
    user.passwordResetAttempts = 0;
    user.passwordResetLastAttempt = undefined;
  }
};
