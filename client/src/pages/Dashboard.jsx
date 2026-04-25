import { useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';

const Dashboard = () => {
  const { user } = useContext(AuthContext);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
      <h1 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4 text-white">
        Welcome, {user?.profile?.firstName}!
      </h1>
      
      <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-xl p-4 sm:p-5 mb-3 sm:mb-4">
        <h2 className="text-lg sm:text-xl font-semibold mb-2 sm:mb-3 text-white">Your Profile</h2>
        <div className="space-y-1 text-sm sm:text-base text-gray-300">
          <p><strong className="text-white">Role:</strong> {user?.role}</p>
          <p><strong className="text-white">Email:</strong> <span className="break-all">{user?.email}</span></p>
          <p><strong className="text-white">Name:</strong> {user?.profile?.firstName} {user?.profile?.lastName}</p>
        </div>
      </div>

      {user?.role === 'tutor' && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 sm:p-5">
          <h3 className="text-base sm:text-lg font-semibold mb-2 text-white">Complete Your Profile</h3>
          <p className="text-sm sm:text-base text-gray-300 mb-3">
            Add your education, experience, certifications, and achievements to attract more families.
          </p>
          <Link to="/profile/edit">
            <button className="w-full sm:w-auto bg-white text-black px-4 sm:px-5 py-2 sm:py-2.5 text-sm sm:text-base rounded hover:bg-gray-200 transition font-semibold">
              Edit Profile
            </button>
          </Link>
        </div>
      )}

      {user?.role === 'family' && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 sm:p-5">
          <h3 className="text-base sm:text-lg font-semibold mb-2 text-white">Post a Job</h3>
          <p className="text-sm sm:text-base text-gray-300 mb-3">
            Create a job posting to find the perfect tutor for your needs.
          </p>
          <div className="flex flex-col sm:flex-row flex-wrap gap-2 sm:gap-3">
            <Link to="/jobs/post" className="flex-1 sm:flex-none">
              <button className="w-full bg-white text-black px-4 sm:px-5 py-2 sm:py-2.5 text-sm sm:text-base rounded hover:bg-gray-200 transition font-semibold">
                Create Job Posting
              </button>
            </Link>
            <Link to="/jobs/my-jobs" className="flex-1 sm:flex-none">
              <button className="w-full bg-gray-800 text-white px-4 sm:px-5 py-2 sm:py-2.5 text-sm sm:text-base rounded hover:bg-gray-700 transition border border-gray-700">
                View My Jobs
              </button>
            </Link>
          </div>
        </div>
      )}

      {user?.role === 'agency' && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 sm:p-5">
          <h3 className="text-base sm:text-lg font-semibold mb-2 text-white">Evaluation Requests</h3>
          <p className="text-sm sm:text-base text-gray-300 mb-3">
            Review and respond to tutor evaluation requests from families.
          </p>
          <button className="w-full sm:w-auto bg-white text-black px-4 sm:px-5 py-2 sm:py-2.5 text-sm sm:text-base rounded hover:bg-gray-200 transition font-semibold">
            View Requests
          </button>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
