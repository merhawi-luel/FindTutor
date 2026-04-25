import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Navbar = () => {
  const { user, logout } = useContext(AuthContext);

  return (
    <nav className="bg-black border-b border-gray-800 shadow-lg w-full">
      <div className="w-full max-w-full mx-auto px-4 sm:px-6">
        <div className="flex justify-between items-center h-14 overflow-x-hidden">
          <div className="flex items-center min-w-0 flex-shrink-0">
            <Link to="/" className="text-lg sm:text-xl font-bold text-white whitespace-nowrap">
              FindTutor
            </Link>
            <div className="hidden md:flex ml-6 space-x-1">
              <Link to="/jobs" className="text-sm sm:text-base text-gray-300 hover:text-white px-2 sm:px-3 py-2 transition whitespace-nowrap">
                Find Jobs
              </Link>
              {user && (
                <>
                  <Link to="/dashboard" className="text-sm sm:text-base text-gray-300 hover:text-white px-2 sm:px-3 py-2 transition whitespace-nowrap">
                    Dashboard
                  </Link>
                  {user.role === 'tutor' && (
                    <Link to="/applications" className="text-sm sm:text-base text-gray-300 hover:text-white px-2 sm:px-3 py-2 transition whitespace-nowrap">
                      Applications
                    </Link>
                  )}
                  {(user.role === 'agency' || user.role === 'family') && (
                    <Link to="/evaluations" className="text-sm sm:text-base text-gray-300 hover:text-white px-2 sm:px-3 py-2 transition whitespace-nowrap">
                      Evaluations
                    </Link>
                  )}
                </>
              )}
            </div>
          </div>
          <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
            {user ? (
              <>
                <span className="hidden sm:inline text-sm sm:text-base text-gray-300 truncate max-w-[150px]">
                  {user.profile?.firstName}
                </span>
                <button
                  onClick={logout}
                  className="bg-red-600 text-white text-sm sm:text-base px-3 sm:px-4 py-1.5 sm:py-2 rounded hover:bg-red-700 transition whitespace-nowrap"
                >
                  Logout
                </button>
              </>
            ) : (
              <>
                <Link to="/login" className="text-sm sm:text-base text-gray-300 hover:text-white px-2 sm:px-3 py-2 transition whitespace-nowrap">
                  Login
                </Link>
                <Link
                  to="/register"
                  className="bg-white text-black text-sm sm:text-base px-3 sm:px-4 py-1.5 sm:py-2 rounded hover:bg-gray-200 transition font-semibold whitespace-nowrap"
                >
                  Sign Up
                </Link>
              </>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
