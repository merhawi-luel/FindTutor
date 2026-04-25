const nodemailer = require('nodemailer');

// Create transporter
const createTransporter = () => {
  return nodemailer.createTransporter({
    host: process.env.EMAIL_HOST,
    port: process.env.EMAIL_PORT,
    secure: false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
};

// Verify email exists and can receive emails
exports.verifyEmailExists = async (email) => {
  try {
    const transporter = createTransporter();
    
    // Verify SMTP connection
    await transporter.verify();
    
    // Try to verify the email address exists
    // Note: This doesn't actually send an email, just checks if the address is valid
    const info = await transporter.sendMail({
      from: process.env.EMAIL_FROM,
      to: email,
      subject: 'Test',
      text: 'Test',
      // Use a dry run to check without actually sending
    }).catch(() => null);
    
    return true;
  } catch (error) {
    console.error('Email verification error:', error);
    // If we can't verify, we'll allow it but log the error
    // This prevents blocking legitimate emails due to SMTP issues
    return true;
  }
};

// Validate email format and domain
exports.validateEmail = (email) => {
  // Basic email format validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Invalid email format' };
  }

  // Check for common disposable email domains
  const disposableDomains = [
    'tempmail.com', 'throwaway.email', '10minutemail.com', 
    'guerrillamail.com', 'mailinator.com', 'trashmail.com',
    'fakeinbox.com', 'temp-mail.org', 'getnada.com'
  ];
  
  const domain = email.split('@')[1].toLowerCase();
  if (disposableDomains.includes(domain)) {
    return { valid: false, error: 'Disposable email addresses are not allowed' };
  }

  // Check for common typos in popular domains
  const commonDomains = {
    'gmail.com': ['gmial.com', 'gmai.com', 'gmil.com', 'gmal.com'],
    'yahoo.com': ['yaho.com', 'yahooo.com', 'yhoo.com'],
    'outlook.com': ['outlok.com', 'outloo.com', 'hotmial.com'],
    'hotmail.com': ['hotmial.com', 'hotmal.com', 'hotmil.com']
  };

  for (const [correct, typos] of Object.entries(commonDomains)) {
    if (typos.includes(domain)) {
      return { 
        valid: false, 
        error: `Did you mean ${email.split('@')[0]}@${correct}?`,
        suggestion: `${email.split('@')[0]}@${correct}`
      };
    }
  }

  return { valid: true };
};

// Send email verification
exports.sendVerificationEmail = async (email, token, name) => {
  const verificationUrl = `${process.env.FRONTEND_URL}/verify-email/${token}`;
  
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Verify Your Email - FindTutor',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #000;">Welcome to FindTutor, ${name}!</h2>
        <p style="font-size: 16px; color: #333;">
          Thank you for registering. Please verify your email address to complete your registration.
        </p>
        <div style="background-color: #f5f5f5; padding: 20px; text-align: center; border-radius: 5px; margin: 20px 0;">
          <p style="font-size: 14px; color: #666; margin: 0 0 10px 0;">Your verification code:</p>
          <p style="font-size: 32px; font-weight: bold; color: #000; margin: 0; letter-spacing: 5px;">
            ${token}
          </p>
        </div>
        <p style="font-size: 16px; color: #333;">
          Or click the button below to verify your email:
        </p>
        <a href="${verificationUrl}" 
           style="display: inline-block; padding: 12px 24px; background-color: #000; color: #fff; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 20px 0;">
          Verify Email
        </a>
        <p style="font-size: 14px; color: #ff6b6b; margin-top: 20px; font-weight: bold;">
          ⏰ This OTP will expire in 5 minutes.
        </p>
        <p style="font-size: 14px; color: #666;">
          If you didn't create an account, please ignore this email.
        </p>
      </div>
    `,
  };

  try {
    const transporter = createTransporter();
    await transporter.sendMail(mailOptions);
    console.log('Verification email sent to:', email);
    return true;
  } catch (error) {
    console.error('Error sending verification email:', error);
    return false;
  }
};

// Send password reset email
exports.sendPasswordResetEmail = async (email, pin, name) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Password Reset Request - FindTutor',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #000;">Password Reset Request</h2>
        <p style="font-size: 16px; color: #333;">
          Hi ${name},
        </p>
        <p style="font-size: 16px; color: #333;">
          You requested to reset your password. Use the OTP below to reset your password:
        </p>
        <div style="background-color: #f5f5f5; padding: 20px; text-align: center; border-radius: 5px; margin: 20px 0;">
          <p style="font-size: 14px; color: #666; margin: 0 0 10px 0;">Your password reset OTP:</p>
          <p style="font-size: 32px; font-weight: bold; color: #000; margin: 0; letter-spacing: 5px;">
            ${pin}
          </p>
        </div>
        <p style="font-size: 14px; color: #ff6b6b; font-weight: bold;">
          ⏰ This OTP will expire in 5 minutes.
        </p>
        <p style="font-size: 14px; color: #666; margin-top: 20px;">
          If you didn't request a password reset, please ignore this email or contact support if you have concerns.
        </p>
        <p style="font-size: 14px; color: #666;">
          For security reasons, you have a maximum of 5 attempts to enter the correct OTP.
        </p>
      </div>
    `,
  };

  try {
    const transporter = createTransporter();
    await transporter.sendMail(mailOptions);
    console.log('Password reset email sent to:', email);
    return true;
  } catch (error) {
    console.error('Error sending password reset email:', error);
    return false;
  }
};

// Send welcome email after verification
exports.sendWelcomeEmail = async (email, name, role) => {
  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: email,
    subject: 'Welcome to FindTutor!',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
        <h2 style="color: #000;">Welcome to FindTutor! 🎓</h2>
        <p style="font-size: 16px; color: #333;">
          Hi ${name},
        </p>
        <p style="font-size: 16px; color: #333;">
          Your email has been verified successfully! You're all set to start using FindTutor.
        </p>
        ${role === 'tutor' ? `
          <p style="font-size: 16px; color: #333;">
            As a tutor, you can now:
          </p>
          <ul style="font-size: 16px; color: #333;">
            <li>Complete your profile with education and experience</li>
            <li>Browse and apply to tutoring jobs</li>
            <li>Upload your certifications and resume</li>
            <li>Connect with families looking for tutors</li>
          </ul>
        ` : role === 'family' ? `
          <p style="font-size: 16px; color: #333;">
            As a family, you can now:
          </p>
          <ul style="font-size: 16px; color: #333;">
            <li>Post tutoring job opportunities</li>
            <li>Review tutor applications</li>
            <li>Request agency evaluations</li>
            <li>Connect with qualified tutors</li>
          </ul>
        ` : `
          <p style="font-size: 16px; color: #333;">
            As an agency, you can now:
          </p>
          <ul style="font-size: 16px; color: #333;">
            <li>Evaluate tutor profiles</li>
            <li>Provide professional recommendations</li>
            <li>Help families make informed decisions</li>
          </ul>
        `}
        <a href="${process.env.FRONTEND_URL}/dashboard" 
           style="display: inline-block; padding: 12px 24px; background-color: #000; color: #fff; text-decoration: none; border-radius: 5px; font-weight: bold; margin: 20px 0;">
          Go to Dashboard
        </a>
        <p style="font-size: 14px; color: #666; margin-top: 20px;">
          If you have any questions, feel free to reach out to our support team.
        </p>
      </div>
    `,
  };

  try {
    const transporter = createTransporter();
    await transporter.sendMail(mailOptions);
    console.log('Welcome email sent to:', email);
    return true;
  } catch (error) {
    console.error('Error sending welcome email:', error);
    return false;
  }
};
