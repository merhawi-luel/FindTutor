import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';

const Jobs = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    subjects: '',
    grade: '',
    location: ''
  });

  useEffect(() => {
    fetchJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const params = new URLSearchParams();
      if (filters.subjects) params.append('subjects', filters.subjects);
      if (filters.grade) params.append('grade', filters.grade);
      if (filters.location) params.append('location', filters.location);

      const { data } = await axios.get(`/api/jobs?${params.toString()}`);
      setJobs(data);
      setError('');
    } catch (err) {
      setError('Failed to load jobs');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    setLoading(true);
    fetchJobs();
  };

  if (loading) {
    return (
      <div className="max-w-6xl mx-auto px-6 py-6">
        <h1 className="text-3xl font-bold mb-4 text-white">Browse Tutoring Jobs</h1>
        <div className="bg-gray-900 border border-gray-800 rounded-lg shadow-xl p-6">
          <p className="text-base text-gray-400">Loading jobs...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-6 py-6">
      <h1 className="text-3xl font-bold mb-4 text-white">Browse Tutoring Jobs</h1>

      {/* Search Filters */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-5 mb-4">
        <form onSubmit={handleSearch} className="grid md:grid-cols-4 gap-3">
          <input
            type="text"
            placeholder="Subject (e.g., Math)"
            className="px-3 py-2.5 text-base bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
            value={filters.subjects}
            onChange={(e) => setFilters({ ...filters, subjects: e.target.value })}
          />
          <input
            type="text"
            placeholder="Grade Level"
            className="px-3 py-2.5 text-base bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
            value={filters.grade}
            onChange={(e) => setFilters({ ...filters, grade: e.target.value })}
          />
          <input
            type="text"
            placeholder="Location"
            className="px-3 py-2.5 text-base bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
            value={filters.location}
            onChange={(e) => setFilters({ ...filters, location: e.target.value })}
          />
          <button
            type="submit"
            className="bg-white text-black px-5 py-2.5 text-base rounded-lg hover:bg-gray-200 transition font-semibold"
          >
            Search
          </button>
        </form>
      </div>

      {error && (
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-2.5 text-base rounded mb-4">
          {error}
        </div>
      )}

      {jobs.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 text-center">
          <p className="text-base text-gray-400 mb-3">No jobs found. Try adjusting your search filters.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {jobs.map(job => (
            <div key={job._id} className="bg-gray-900 border border-gray-800 rounded-lg p-5 hover:border-gray-700 transition">
              <div className="flex justify-between items-start mb-3">
                <div className="flex-1">
                  <Link to={`/jobs/${job._id}`}>
                    <h2 className="text-xl font-semibold text-white hover:text-gray-300 mb-2">
                      {job.title}
                    </h2>
                  </Link>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {job.subjects.map((subject, index) => (
                      <span key={index} className="bg-gray-800 text-gray-300 px-3 py-1 rounded-full text-sm">
                        {subject}
                      </span>
                    ))}
                  </div>
                  <p className="text-base text-gray-400">Grade: {job.grade}</p>
                </div>
                <div className="text-right ml-4">
                  <p className="text-lg font-semibold text-white">
                    ${job.budget.min} - ${job.budget.max}/hr
                  </p>
                  <span className="text-sm text-gray-400">{job.location.type}</span>
                </div>
              </div>

              <p className="text-base text-gray-300 mb-3 line-clamp-2">{job.description}</p>

              <div className="flex justify-between items-center">
                <div className="flex gap-4 text-sm text-gray-400">
                  <span>📍 {job.location.city || job.location.type}</span>
                  <span>⏰ {job.schedule.frequency || 'Flexible'}</span>
                  <span>📝 {job.applicationsCount} applicant{job.applicationsCount !== 1 ? 's' : ''}</span>
                </div>
                <Link to={`/jobs/${job._id}`}>
                  <button className="bg-white text-black px-5 py-2 text-base rounded hover:bg-gray-200 transition font-semibold">
                    View Details
                  </button>
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Jobs;
