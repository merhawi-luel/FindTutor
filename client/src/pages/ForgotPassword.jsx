import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const ForgotPassword = () => {
  const [step, setStep] = useState(1); // 1: email, 2: OTP and new password
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [remainingAttempts, setRemainingAttempts] = useState(5);
  const [timeLeft, setTimeLeft] = useState(0);

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0 || step === 1) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => prev > 0 ? prev - 1 : 0);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft, step]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleSendOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { data } = await axios.post('/api/auth/forgot-password', { email });
      setMessage(data.message);
      setStep(2);
      setTimeLeft(300); // 5 minutes
      setRemainingAttempts(5);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to send reset OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    
    if (newPassword !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (newPassword.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { data } = await axios.post('/api/auth/reset-password', {
        email,
        otp,
        newPassword
      });
      setMessage(data.message);
      setTimeout(() => window.location.href = '/login', 2000);
    } catch (err) {
      const errorData = err.response?.data;
      setError(errorData?.message || errorData?.error || 'Failed to reset password');
      
      if (errorData?.remainingAttempts !== undefined) {
        setRemainingAttempts(errorData.remainingAttempts);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { data } = await axios.post('/api/auth/forgot-password', { email });
      setMessage(data.message);
      setTimeLeft(300); // Reset to 5 minutes
      setRemainingAttempts(5);
      setOtp('');
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black py-8 px-4">
      <div className="max-w-md w-full bg-gray-900 rounded-lg shadow-xl border border-gray-800 p-6">
        <h2 className="text-2xl font-bold text-center mb-4 text-white">
          {step === 1 ? 'Forgot Password' : 'Reset Password'}
        </h2>

        {/* Timer (only show in step 2) */}
        {step === 2 && (
          <div className="text-center mb-4">
            <p className="text-sm text-gray-400">Time remaining:</p>
            <p className={`text-2xl font-bold ${timeLeft < 60 ? 'text-red-400' : 'text-white'}`}>
              {formatTime(timeLeft)}
            </p>
            {timeLeft === 0 && (
              <p className="text-sm text-red-400 mt-2">OTP expired. Please request a new one.</p>
            )}
          </div>
        )}

        {/* Remaining Attempts */}
        {step === 2 && remainingAttempts < 5 && remainingAttempts > 0 && (
          <div className="bg-yellow-900 border border-yellow-700 text-yellow-200 px-4 py-2 text-sm rounded mb-3 text-center">
            {remainingAttempts} attempt{remainingAttempts > 1 ? 's' : ''} remaining
          </div>
        )}

        {message && (
          <div className="bg-green-900 border border-green-700 text-green-200 px-4 py-2.5 text-sm sm:text-base rounded mb-3">
            {message}
          </div>
        )}

        {error && (
          <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-2.5 text-sm sm:text-base rounded mb-3">
            {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleSendOTP}>
            <p className="text-sm sm:text-base text-gray-300 mb-4">
              Enter your email address and we'll send you a 6-digit OTP to reset your password.
            </p>
            
            <div className="mb-4">
              <label className="block text-gray-300 mb-1.5 text-sm sm:text-base">Email Address</label>
              <input
                type="email"
                className="w-full px-3 py-2.5 text-sm sm:text-base bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="your-email@example.com"
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-white text-black py-2.5 text-sm sm:text-base rounded-lg hover:bg-gray-200 font-semibold transition disabled:opacity-50"
            >
              {loading ? 'Sending...' : 'Send Reset OTP'}
            </button>

            <div className="mt-4 text-center">
              <Link to="/login" className="text-sm sm:text-base text-white hover:underline">
                Back to Login
              </Link>
            </div>
          </form>
        ) : (
          <form onSubmit={handleResetPassword}>
            <p className="text-sm sm:text-base text-gray-300 mb-4">
              Enter the 6-digit OTP sent to <strong>{email}</strong> and your new password.
            </p>

            <div className="mb-4">
              <label className="block text-gray-300 mb-1.5 text-sm sm:text-base">Enter OTP</label>
              <input
                type="text"
                className="w-full px-3 py-2.5 text-base sm:text-lg text-center tracking-widest bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white font-bold"
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, '').slice(0, 6))}
                placeholder="000000"
                maxLength={6}
                required
                disabled={timeLeft === 0 || remainingAttempts === 0}
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-300 mb-1.5 text-sm sm:text-base">New Password</label>
              <input
                type="password"
                className="w-full px-3 py-2.5 text-sm sm:text-base bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Enter new password (min 6 characters)"
                minLength={6}
                required
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-300 mb-1.5 text-sm sm:text-base">Confirm Password</label>
              <input
                type="password"
                className="w-full px-3 py-2.5 text-sm sm:text-base bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Confirm new password"
                minLength={6}
                required
              />
            </div>

            <button
              type="submit"
              disabled={loading || otp.length !== 6 || timeLeft === 0 || remainingAttempts === 0}
              className="w-full bg-white text-black py-2.5 text-sm sm:text-base rounded-lg hover:bg-gray-200 font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? 'Resetting...' : 'Reset Password'}
            </button>

            <div className="mt-4 text-center space-y-2">
              <button
                type="button"
                onClick={handleResendOTP}
                disabled={loading}
                className="text-sm sm:text-base text-white hover:underline disabled:opacity-50 block mx-auto"
              >
                Resend OTP
              </button>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="text-sm sm:text-base text-gray-400 hover:text-white block mx-auto"
              >
                Use different email
              </button>
            </div>

            {/* Security Info */}
            <div className="mt-6 pt-4 border-t border-gray-800">
              <p className="text-xs text-gray-500 text-center">
                🔒 For security: Max 5 attempts per OTP • Max 3 requests per 15 minutes
              </p>
            </div>
          </form>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;
