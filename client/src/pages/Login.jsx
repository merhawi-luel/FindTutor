import { useState, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Login = () => {
  const [formData, setFormData] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    try {
      await login(formData.email, formData.password);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.error || 'Login failed');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-black py-8 px-4">
      <div className="max-w-md w-full bg-gray-900 rounded-lg shadow-xl border border-gray-800 p-6">
        <h2 className="text-2xl font-bold text-center mb-4 text-white">Login</h2>
        {error && (
          <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-2.5 text-base rounded mb-3">
            {error}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="mb-3">
            <label className="block text-gray-300 mb-1.5 text-base">Email</label>
            <input
              type="email"
              className="w-full px-3 py-2.5 text-base bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>
          <div className="mb-4">
            <label className="block text-gray-300 mb-1.5 text-base">Password</label>
            <input
              type="password"
              className="w-full px-3 py-2.5 text-base bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
            />
          </div>
          <button
            type="submit"
            className="w-full bg-white text-black py-2.5 text-base rounded-lg hover:bg-gray-200 font-semibold transition"
          >
            Login
          </button>
        </form>
        <p className="text-center mt-3 text-sm sm:text-base text-gray-400">
          <Link to="/forgot-password" className="text-white hover:underline">
            Forgot Password?
          </Link>
        </p>
        <p className="text-center mt-2 text-sm sm:text-base text-gray-400">
          Don't have an account?{' '}
          <Link to="/register" className="text-white hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};

export default Login;
