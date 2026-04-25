/**
 * Email Verification Test Script
 * 
 * This script tests the email verification system to ensure it's working correctly.
 * Run with: node test-email-verification.js
 */

require('dotenv').config();
const { verifyEmailWithAPI } = require('./utils/emailVerification');

const testEmails = [
  { email: 'fake123@gmail.com', shouldPass: false, reason: 'Email does not exist' },
  { email: 'test@tempmail.com', shouldPass: false, reason: 'Disposable email' },
  { email: 'admin@company.com', shouldPass: false, reason: 'Role-based email' },
  { email: 'user@invaliddomain999.com', shouldPass: false, reason: 'Invalid domain' },
  // Add your real email here to test if it passes
  // { email: 'your-real-email@gmail.com', shouldPass: true, reason: 'Valid email' }
];

async function runTests() {
  console.log('='.repeat(60));
  console.log('EMAIL VERIFICATION TEST');
  console.log('='.repeat(60));
  console.log();

  // Check if API key is configured
  if (process.env.ABSTRACT_API_KEY) {
    console.log('✅ Abstract API key is configured');
  } else if (process.env.HUNTER_API_KEY) {
    console.log('✅ Hunter.io API key is configured');
  } else if (process.env.ZEROBOUNCE_API_KEY) {
    console.log('✅ ZeroBounce API key is configured');
  } else {
    console.log('⚠️  No API key configured - using basic verification (less accurate)');
    console.log('   Add ABSTRACT_API_KEY to .env for best results');
  }
  console.log();

  let passed = 0;
  let failed = 0;

  for (const test of testEmails) {
    console.log('-'.repeat(60));
    console.log(`Testing: ${test.email}`);
    console.log(`Expected: ${test.shouldPass ? 'PASS' : 'FAIL'} (${test.reason})`);
    
    try {
      const result = await verifyEmailWithAPI(test.email);
      
      console.log(`Result: ${result.valid ? 'PASS' : 'FAIL'}`);
      console.log(`Reason: ${result.reason}`);
      
      if (result.details) {
        console.log('Details:', JSON.stringify(result.details, null, 2));
      }
      
      const testPassed = result.valid === test.shouldPass;
      if (testPassed) {
        console.log('✅ Test PASSED');
        passed++;
      } else {
        console.log('❌ Test FAILED');
        failed++;
      }
    } catch (error) {
      console.log('❌ Error:', error.message);
      failed++;
    }
    console.log();
  }

  console.log('='.repeat(60));
  console.log('TEST SUMMARY');
  console.log('='.repeat(60));
  console.log(`Passed: ${passed}`);
  console.log(`Failed: ${failed}`);
  console.log(`Total: ${passed + failed}`);
  console.log();

  if (failed === 0) {
    console.log('✅ All tests passed! Email verification is working correctly.');
  } else {
    console.log('⚠️  Some tests failed. Check the results above.');
    if (!process.env.ABSTRACT_API_KEY && !process.env.HUNTER_API_KEY && !process.env.ZEROBOUNCE_API_KEY) {
      console.log();
      console.log('💡 TIP: Add an API key to .env for more accurate verification:');
      console.log('   ABSTRACT_API_KEY=your_key_here');
      console.log('   Get free key: https://www.abstractapi.com/api/email-verification-validation-api');
    }
  }
  console.log();
}

// Run tests
runTests().catch(console.error);
