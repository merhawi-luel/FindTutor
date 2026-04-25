import { useState, useContext, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

const VerifyEmail = () => {
  const { token: urlToken } = useParams();
  const [otp, setOtp] = useState(urlToken || '');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [remainingAttempts, setRemainingAttempts] = useState(5);
  const [timeLeft, setTimeLeft] = useState(300); // 5 minutes in seconds
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Countdown timer
  useEffect(() => {
    if (timeLeft <= 0) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => prev > 0 ? prev - 1 : 0);
    }, 1000);

    return () => clearInterval(timer);
  }, [timeLeft]);

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const handleVerify = async (e) => {
    e.preventDefault();
    
    if (!user?.email) {
      setError('Please login first');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { data } = await axios.post('/api/auth/verify-email', { 
        email: user.email,
        otp: otp 
      });
      setMessage(data.message);
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      const errorData = err.response?.data;
      setError(errorData?.message || errorData?.error || 'Verification failed');
      
      if (errorData?.remainingAttempts !== undefined) {
        setRemainingAttempts(errorData.remainingAttempts);
      }
    } finally {
      setLoading(false);
    }
  };

  const handleResend = async () => {
    if (!user?.email) {
      setError('Please login first');
      return;
    }

    setLoading(true);
    setError('');
    setMessage('');

    try {
      const { data } = await axios.post('/api/auth/resend-verification', { 
        email: user.email 
      });
      setMessage(data.message);
      setTimeLeft(300); // Reset timer to 5 minutes
      setRemainingAttempts(5); // Reset attempts
      setOtp(''); // Clear OTP input
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to resend OTP');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black py-8 px-4">
      <div className="max-w-md w-full bg-gray-900 rounded-lg shadow-xl border border-gray-800 p-6">
        <h2 className="text-2xl font-bold text-center mb-4 text-white">Verify Your Email</h2>
        
        <p className="text-sm sm:text-base text-gray-300 text-center mb-4">
          We've sent a 6-digit OTP to your email. Please enter it below.
        </p>

        {/* Timer */}
        <div className="text-center mb-4">
          <p className="text-sm text-gray-400">Time remaining:</p>
          <p className={`text-2xl font-bold ${timeLeft < 60 ? 'text-red-400' : 'text-white'}`}>
            {formatTime(timeLeft)}
          </p>
          {timeLeft === 0 && (
            <p className="text-sm text-red-400 mt-2">OTP expired. Please request a new one.</p>
          )}
        </div>

        {/* Remaining Attempts */}
        {remainingAttempts < 5 && remainingAttempts > 0 && (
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

        <form onSubmit={handleVerify}>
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

          <button
            type="submit"
            disabled={loading || otp.length !== 6 || timeLeft === 0 || remainingAttempts === 0}
            className="w-full bg-white text-black py-2.5 text-sm sm:text-base rounded-lg hover:bg-gray-200 font-semibold transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Verifying...' : 'Verify Email'}
          </button>
        </form>

        <div className="mt-4 text-center">
          <p className="text-sm sm:text-base text-gray-400 mb-2">
            Didn't receive the OTP?
          </p>
          <button
            onClick={handleResend}
            disabled={loading}
            className="text-sm sm:text-base text-white hover:underline disabled:opacity-50"
          >
            Resend OTP
          </button>
        </div>

        {/* Security Info */}
        <div className="mt-6 pt-4 border-t border-gray-800">
          <p className="text-xs text-gray-500 text-center">
            🔒 For security: Max 5 attempts per OTP • Max 3 requests per 15 minutes
          </p>
        </div>
      </div>
    </div>
  );
};

export default VerifyEmail;
