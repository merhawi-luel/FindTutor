import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

const Applications = () => {
  const { user } = useContext(AuthContext);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const { data } = await axios.get('/api/applications');
      setApplications(data);
    } catch (err) {
      setError('Failed to load applications');
    } finally {
      setLoading(false);
    }
  };

  const shareContactInfo = async (appId) => {
    if (!window.confirm('Share your contact information with this family?')) return;

    try {
      await axios.post(`/api/applications/${appId}/share-contact`);
      alert('Contact information shared successfully!');
      
      // Update local state
      setApplications(applications.map(app => 
        app._id === appId ? { ...app, contactShared: true } : app
      ));
    } catch (err) {
      alert('Failed to share contact information');
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <p className="text-base text-white">Loading...</p>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
      <h1 className="text-2xl sm:text-3xl font-bold mb-3 sm:mb-4 text-white">My Applications</h1>

      {error && (
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-2.5 text-base rounded mb-4">
          {error}
        </div>
      )}

      {applications.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-xl p-6 sm:p-8 text-center">
          <p className="text-base text-gray-400 mb-3">You haven't applied to any jobs yet.</p>
          <Link to="/jobs">
            <button className="bg-white text-black px-5 py-2.5 text-base rounded hover:bg-gray-200 transition font-semibold">
              Browse Jobs
            </button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map(app => (
            <div key={app._id} className="bg-gray-900 border border-gray-800 rounded-lg p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-3">
                <div className="flex-1 min-w-0">
                  <Link to={`/jobs/${app.job._id}`}>
                    <h2 className="text-lg sm:text-xl font-semibold text-white hover:text-gray-300 mb-2">
                      {app.job.title}
                    </h2>
                  </Link>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {app.job.subjects.map((subject, index) => (
                      <span key={index} className="bg-gray-800 text-gray-300 px-2 py-1 rounded text-xs sm:text-sm">
                        {subject}
                      </span>
                    ))}
                  </div>
                  <p className="text-sm sm:text-base text-gray-400">
                    Your Rate: ${app.proposedRate}/hr • Grade: {app.job.grade}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-xs sm:text-sm font-semibold whitespace-nowrap ${
                  app.status === 'pending' ? 'bg-yellow-900 text-yellow-200' :
                  app.status === 'reviewed' ? 'bg-blue-900 text-blue-200' :
                  app.status === 'shortlisted' ? 'bg-purple-900 text-purple-200' :
                  app.status === 'accepted' ? 'bg-green-900 text-green-200' :
                  'bg-red-900 text-red-200'
                }`}>
                  {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                </span>
              </div>

              <div className="border-t border-gray-800 pt-3 mt-3">
                <p className="text-sm sm:text-base text-gray-300 mb-3">
                  <strong className="text-white">Your Cover Letter:</strong><br />
                  {app.coverLetter.substring(0, 150)}...
                </p>

                {app.contactRequested && !app.contactShared && (
                  <div className="bg-blue-900 border border-blue-700 rounded-lg p-3 sm:p-4 mb-3">
                    <p className="text-sm sm:text-base text-blue-200 mb-3">
                      📧 The family has requested your contact information
                    </p>
                    <button
                      onClick={() => shareContactInfo(app._id)}
                      className="w-full sm:w-auto bg-white text-black px-4 py-2 text-sm sm:text-base rounded hover:bg-gray-200 transition font-semibold"
                    >
                      Share My Contact Info
                    </button>
                  </div>
                )}

                {app.contactShared && (
                  <div className="bg-green-900 border border-green-700 rounded-lg p-3 mb-3">
                    <p className="text-sm sm:text-base text-green-200">
                      ✓ Contact information shared with the family
                    </p>
                  </div>
                )}

                {app.status === 'accepted' && (
                  <div className="bg-green-900 border border-green-700 rounded-lg p-3 sm:p-4">
                    <p className="text-sm sm:text-base text-green-200 font-semibold mb-2">
                      🎉 Congratulations! Your application was accepted!
                    </p>
                    {app.notes && (
                      <p className="text-sm sm:text-base text-green-100">
                        Message: {app.notes}
                      </p>
                    )}
                  </div>
                )}

                {app.status === 'rejected' && app.notes && (
                  <div className="bg-red-900 border border-red-700 rounded-lg p-3 sm:p-4">
                    <p className="text-sm sm:text-base text-red-200">
                      Message: {app.notes}
                    </p>
                  </div>
                )}

                <p className="text-xs sm:text-sm text-gray-500 mt-3">
                  Applied {new Date(app.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Applications;
