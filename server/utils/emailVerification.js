const dns = require('dns').promises;
const net = require('net');
const axios = require('axios');

// Professional Email Verification using API services
exports.verifyEmailWithAPI = async (email) => {
  try {
    // Option 1: Abstract API (Recommended - Most accurate)
    if (process.env.ABSTRACT_API_KEY) {
      const response = await axios.get(`https://emailvalidation.abstractapi.com/v1/?api_key=${process.env.ABSTRACT_API_KEY}&email=${email}`);
      const data = response.data;
      
      console.log('Abstract API response:', data);
      
      // Check deliverability
      if (data.deliverability === 'UNDELIVERABLE') {
        return {
          valid: false,
          reason: 'This email address does not exist or cannot receive emails',
          details: data
        };
      }
      
      if (data.is_disposable_email.value) {
        return {
          valid: false,
          reason: 'Disposable email addresses are not allowed',
          details: data
        };
      }
      
      if (data.is_free_email.value === false && data.is_role_email.value) {
        return {
          valid: false,
          reason: 'Role-based emails (info@, admin@, etc.) are not allowed for personal accounts',
          details: data
        };
      }
      
      if (data.quality_score < 0.7) {
        return {
          valid: false,
          reason: 'Email quality score too low. Please use a valid personal email address',
          details: data
        };
      }
      
      return {
        valid: true,
        reason: 'Email verified successfully',
        details: data
      };
    }
    
    // Option 2: Hunter.io
    if (process.env.HUNTER_API_KEY) {
      const response = await axios.get(`https://api.hunter.io/v2/email-verifier?email=${email}&api_key=${process.env.HUNTER_API_KEY}`);
      const data = response.data.data;
      
      console.log('Hunter.io response:', data);
      
      if (data.status === 'invalid') {
        return {
          valid: false,
          reason: 'This email address is invalid or does not exist',
          details: data
        };
      }
      
      if (data.disposable) {
        return {
          valid: false,
          reason: 'Disposable email addresses are not allowed',
          details: data
        };
      }
      
      if (data.score < 50) {
        return {
          valid: false,
          reason: 'Email verification score too low. Please use a valid email address',
          details: data
        };
      }
      
      return {
        valid: true,
        reason: 'Email verified successfully',
        details: data
      };
    }
    
    // Option 3: ZeroBounce
    if (process.env.ZEROBOUNCE_API_KEY) {
      const response = await axios.get(`https://api.zerobounce.net/v2/validate?api_key=${process.env.ZEROBOUNCE_API_KEY}&email=${email}`);
      const data = response.data;
      
      console.log('ZeroBounce response:', data);
      
      if (data.status === 'invalid') {
        return {
          valid: false,
          reason: 'This email address is invalid',
          details: data
        };
      }
      
      if (data.status === 'catch-all' || data.status === 'unknown') {
        return {
          valid: false,
          reason: 'Cannot verify this email address. Please use a different email',
          details: data
        };
      }
      
      if (data.disposable === 'true') {
        return {
          valid: false,
          reason: 'Disposable email addresses are not allowed',
          details: data
        };
      }
      
      return {
        valid: true,
        reason: 'Email verified successfully',
        details: data
      };
    }
    
    // Fallback: Use basic verification if no API key is configured
    console.log('No API key configured, using basic verification');
    return await exports.verifyEmailExists(email);
    
  } catch (error) {
    console.error('API email verification error:', error.message);
    // Fallback to basic verification on API error
    return await exports.verifyEmailExists(email);
  }
};

// Check if email domain has valid MX records
const checkMXRecords = async (domain) => {
  try {
    const addresses = await dns.resolveMx(domain);
    return addresses && addresses.length > 0;
  } catch (error) {
    console.error('MX record check failed:', error.message);
    return false;
  }
};

// Check if SMTP server accepts the email
const checkSMTP = async (email) => {
  return new Promise((resolve) => {
    const domain = email.split('@')[1];
    
    dns.resolveMx(domain).then(addresses => {
      if (!addresses || addresses.length === 0) {
        resolve({ valid: false, reason: 'No mail server found for this domain' });
        return;
      }

      const mx = addresses[0].exchange;
      const client = net.createConnection(25, mx);
      let response = '';
      let step = 0;

      const timeout = setTimeout(() => {
        client.destroy();
        resolve({ valid: true, reason: 'Timeout - assuming valid' });
      }, 5000);

      client.on('data', (data) => {
        response = data.toString();
        
        if (step === 0 && response.includes('220')) {
          client.write('HELO findtutor.com\r\n');
          step = 1;
        } else if (step === 1 && response.includes('250')) {
          client.write('MAIL FROM:<verify@findtutor.com>\r\n');
          step = 2;
        } else if (step === 2 && response.includes('250')) {
          client.write(`RCPT TO:<${email}>\r\n`);
          step = 3;
        } else if (step === 3) {
          clearTimeout(timeout);
          client.write('QUIT\r\n');
          
          if (response.includes('250')) {
            resolve({ valid: true, reason: 'Email verified by SMTP' });
          } else if (response.includes('550') || response.includes('551') || response.includes('553')) {
            resolve({ valid: false, reason: 'Email address does not exist' });
          } else {
            resolve({ valid: true, reason: 'Could not verify - assuming valid' });
          }
          
          client.end();
        }
      });

      client.on('error', (err) => {
        clearTimeout(timeout);
        console.error('SMTP check error:', err.message);
        resolve({ valid: true, reason: 'SMTP check failed - assuming valid' });
      });

      client.on('end', () => {
        clearTimeout(timeout);
      });
    }).catch(err => {
      console.error('DNS resolution error:', err.message);
      resolve({ valid: false, reason: 'Invalid domain' });
    });
  });
};

// Main email verification function
exports.verifyEmailExists = async (email) => {
  try {
    // Step 1: Basic format validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return { 
        valid: false, 
        reason: 'Invalid email format',
        canRetry: true 
      };
    }

    const domain = email.split('@')[1].toLowerCase();

    // Step 2: Check for disposable email domains
    const disposableDomains = [
      'tempmail.com', 'throwaway.email', '10minutemail.com', 
      'guerrillamail.com', 'mailinator.com', 'trashmail.com',
      'fakeinbox.com', 'temp-mail.org', 'getnada.com', 'maildrop.cc',
      'yopmail.com', 'sharklasers.com', 'guerrillamailblock.com'
    ];
    
    if (disposableDomains.includes(domain)) {
      return { 
        valid: false, 
        reason: 'Disposable email addresses are not allowed. Please use a permanent email address.',
        canRetry: true 
      };
    }

    // Step 3: Check for common typos
    const commonDomains = {
      'gmail.com': ['gmial.com', 'gmai.com', 'gmil.com', 'gmal.com', 'gnail.com'],
      'yahoo.com': ['yaho.com', 'yahooo.com', 'yhoo.com', 'yajoo.com'],
      'outlook.com': ['outlok.com', 'outloo.com', 'putlook.com'],
      'hotmail.com': ['hotmial.com', 'hotmal.com', 'hotmil.com', 'hotmai.com']
    };

    for (const [correct, typos] of Object.entries(commonDomains)) {
      if (typos.includes(domain)) {
        return { 
          valid: false, 
          reason: `Did you mean ${email.split('@')[0]}@${correct}?`,
          suggestion: `${email.split('@')[0]}@${correct}`,
          canRetry: true 
        };
      }
    }

    // Step 4: Check MX records (mail server exists)
    const hasMX = await checkMXRecords(domain);
    if (!hasMX) {
      return { 
        valid: false, 
        reason: 'This email domain does not have a mail server. Please check the email address.',
        canRetry: true 
      };
    }

    // Step 5: SMTP verification (check if email exists)
    // Note: Many servers block this, so we'll be lenient
    const smtpCheck = await checkSMTP(email);
    
    if (!smtpCheck.valid && smtpCheck.reason === 'Email address does not exist') {
      return { 
        valid: false, 
        reason: 'This email address does not exist. Please check and try again.',
        canRetry: true 
      };
    }

    // If we got here, email passed all checks
    return { 
      valid: true, 
      reason: 'Email verified successfully',
      canRetry: false 
    };

  } catch (error) {
    console.error('Email verification error:', error);
    // On error, allow registration to proceed
    return { 
      valid: true, 
      reason: 'Could not verify email - proceeding with registration',
      canRetry: false 
    };
  }
};

// Quick validation without SMTP check (faster)
exports.quickValidateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return { valid: false, error: 'Invalid email format' };
  }

  const disposableDomains = [
    'tempmail.com', 'throwaway.email', '10minutemail.com', 
    'guerrillamail.com', 'mailinator.com', 'trashmail.com',
    'fakeinbox.com', 'temp-mail.org', 'getnada.com'
  ];
  
  const domain = email.split('@')[1].toLowerCase();
  if (disposableDomains.includes(domain)) {
    return { valid: false, error: 'Disposable email addresses are not allowed' };
  }

  const commonDomains = {
    'gmail.com': ['gmial.com', 'gmai.com', 'gmil.com', 'gmal.com'],
    'yahoo.com': ['yaho.com', 'yahooo.com', 'yhoo.com'],
    'outlook.com': ['outlok.com', 'outloo.com'],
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
