import { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

const MyJobs = () => {
  const { user } = useContext(AuthContext);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchMyJobs();
  }, []);

  const fetchMyJobs = async () => {
    try {
      const { data } = await axios.get('/api/jobs/my-jobs');
      setJobs(data);
    } catch (err) {
      setError('Failed to load jobs');
    } finally {
      setLoading(false);
    }
  };

  const deleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job?')) return;

    try {
      await axios.delete(`/api/jobs/${jobId}`);
      setJobs(jobs.filter(job => job._id !== jobId));
    } catch (err) {
      alert('Failed to delete job');
    }
  };

  const updateJobStatus = async (jobId, status) => {
    try {
      await axios.put(`/api/jobs/${jobId}`, { status });
      setJobs(jobs.map(job => 
        job._id === jobId ? { ...job, status } : job
      ));
    } catch (err) {
      alert('Failed to update job status');
    }
  };

  if (!user || user.role !== 'family') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-white">This page is only available for families.</p>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-white">Loading...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-white">My Job Postings</h1>
        <Link to="/jobs/post">
          <button className="bg-white text-black px-6 py-2 rounded-lg hover:bg-gray-200 transition font-semibold">
            + Post New Job
          </button>
        </Link>
      </div>

      {error && (
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      {jobs.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 text-center">
          <p className="text-gray-400 mb-4">You haven't posted any jobs yet.</p>
          <Link to="/jobs/post">
            <button className="bg-white text-black px-6 py-2 rounded-lg hover:bg-gray-200 transition font-semibold">
              Post Your First Job
            </button>
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map(job => (
            <div key={job._id} className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              <div className="flex justify-between items-start mb-4">
                <div>
                  <h2 className="text-xl font-semibold text-white mb-2">{job.title}</h2>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {job.subjects.map((subject, index) => (
                      <span key={index} className="bg-gray-800 text-gray-300 px-3 py-1 rounded-full text-sm">
                        {subject}
                      </span>
                    ))}
                  </div>
                  <p className="text-gray-400 text-sm">Grade: {job.grade}</p>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <span className={`px-3 py-1 rounded-full text-sm font-semibold ${
                    job.status === 'open' ? 'bg-green-900 text-green-200' :
                    job.status === 'filled' ? 'bg-blue-900 text-blue-200' :
                    'bg-gray-800 text-gray-300'
                  }`}>
                    {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
                  </span>
                  <span className="text-gray-400 text-sm">
                    {job.applicationsCount} application{job.applicationsCount !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>

              <p className="text-gray-300 mb-4 line-clamp-2">{job.description}</p>

              <div className="grid md:grid-cols-3 gap-4 mb-4 text-sm">
                <div>
                  <span className="text-gray-400">Location:</span>
                  <p className="text-white">{job.location.type}</p>
                </div>
                <div>
                  <span className="text-gray-400">Budget:</span>
                  <p className="text-white">
                    ${job.budget.min} - ${job.budget.max}/hr
                  </p>
                </div>
                <div>
                  <span className="text-gray-400">Schedule:</span>
                  <p className="text-white">{job.schedule.frequency || 'Flexible'}</p>
                </div>
              </div>

              <div className="flex gap-2 flex-wrap">
                <Link to={`/jobs/${job._id}`}>
                  <button className="bg-white text-black px-3 sm:px-4 py-2 rounded hover:bg-gray-200 transition text-xs sm:text-sm font-semibold whitespace-nowrap">
                    View Details
                  </button>
                </Link>

                <Link to={`/jobs/${job._id}/applications`}>
                  <button className="bg-green-600 text-white px-3 sm:px-4 py-2 rounded hover:bg-green-700 transition text-xs sm:text-sm font-semibold whitespace-nowrap">
                    View Applications ({job.applicationsCount})
                  </button>
                </Link>

                <Link to={`/jobs/${job._id}/share`}>
                  <button className="bg-blue-600 text-white px-3 sm:px-4 py-2 rounded hover:bg-blue-700 transition text-xs sm:text-sm font-semibold whitespace-nowrap">
                    Share Job
                  </button>
                </Link>
                
                {job.status === 'open' && (
                  <button
                    onClick={() => updateJobStatus(job._id, 'closed')}
                    className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-700 transition text-sm border border-gray-700"
                  >
                    Close Job
                  </button>
                )}
                
                {job.status === 'closed' && (
                  <button
                    onClick={() => updateJobStatus(job._id, 'open')}
                    className="bg-gray-800 text-white px-4 py-2 rounded hover:bg-gray-700 transition text-sm border border-gray-700"
                  >
                    Reopen Job
                  </button>
                )}

                <button
                  onClick={() => deleteJob(job._id)}
                  className="bg-red-900 text-red-200 px-4 py-2 rounded hover:bg-red-800 transition text-sm"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyJobs;
