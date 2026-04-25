import { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

const JobDetail = () => {
  const { id } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [applying, setApplying] = useState(false);
  const [applicationData, setApplicationData] = useState({
    coverLetter: '',
    proposedRate: '',
    availability: ''
  });

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      const { data } = await axios.get(`/api/jobs/${id}`);
      setJob(data);
      setApplicationData({
        ...applicationData,
        proposedRate: data.budget.min
      });
      setError('');
    } catch (err) {
      setError('Failed to load job details');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleApply = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    if (user.role !== 'tutor') {
      alert('Only tutors can apply to jobs');
      return;
    }

    setApplying(true);
    try {
      await axios.post('/api/applications', {
        jobId: id,
        ...applicationData
      });
      alert('Application submitted successfully!');
      navigate('/applications');
    } catch (err) {
      alert(err.response?.data?.error || 'Failed to submit application');
    } finally {
      setApplying(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-6">
        <p className="text-base text-white">Loading job details...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="max-w-5xl mx-auto px-6 py-6">
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-2.5 text-base rounded mb-4">
          {error || 'Job not found'}
        </div>
        <Link to="/jobs" className="text-white hover:underline">
          ← Back to Jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-6">
      <Link to="/jobs" className="text-base text-gray-400 hover:text-white mb-3 inline-block">
        ← Back to Jobs
      </Link>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-5 mb-4">
        <div className="flex justify-between items-start mb-4">
          <div>
            <h1 className="text-3xl font-bold text-white mb-3">{job.title}</h1>
            <div className="flex flex-wrap gap-2 mb-3">
              {job.subjects.map((subject, index) => (
                <span key={index} className="bg-gray-800 text-gray-300 px-3 py-1 rounded-full text-base">
                  {subject}
                </span>
              ))}
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold text-white">
              ${job.budget.min} - ${job.budget.max}/hr
            </p>
            <span className={`inline-block mt-2 px-3 py-1 rounded-full text-sm font-semibold ${
              job.status === 'open' ? 'bg-green-900 text-green-200' : 'bg-gray-800 text-gray-300'
            }`}>
              {job.status.charAt(0).toUpperCase() + job.status.slice(1)}
            </span>
          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-4 mb-4 text-base">
          <div>
            <span className="text-gray-400">Grade Level:</span>
            <p className="text-white font-semibold">{job.grade}</p>
          </div>
          <div>
            <span className="text-gray-400">Location:</span>
            <p className="text-white font-semibold">{job.location.type}</p>
            {job.location.city && <p className="text-gray-300">{job.location.city}, {job.location.state}</p>}
          </div>
          <div>
            <span className="text-gray-400">Schedule:</span>
            <p className="text-white font-semibold">{job.schedule.frequency || 'Flexible'}</p>
            {job.schedule.hoursPerWeek && <p className="text-gray-300">{job.schedule.hoursPerWeek} hrs/week</p>}
          </div>
        </div>

        {job.schedule.preferredDays && job.schedule.preferredDays.length > 0 && (
          <div className="mb-4">
            <span className="text-base text-gray-400">Preferred Days:</span>
            <div className="flex flex-wrap gap-2 mt-1">
              {job.schedule.preferredDays.map((day, index) => (
                <span key={index} className="bg-gray-800 text-white px-3 py-1 rounded text-sm">
                  {day}
                </span>
              ))}
            </div>
          </div>
        )}

        {job.schedule.preferredTime && (
          <div className="mb-4">
            <span className="text-base text-gray-400">Preferred Time:</span>
            <p className="text-base text-white">{job.schedule.preferredTime}</p>
          </div>
        )}
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-5 mb-4">
        <h2 className="text-xl font-semibold text-white mb-3">Description</h2>
        <p className="text-base text-gray-300 whitespace-pre-wrap">{job.description}</p>
      </div>

      {(job.requirements.experience || job.requirements.education || job.requirements.certifications.length > 0 || job.requirements.other) && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-5 mb-4">
          <h2 className="text-xl font-semibold text-white mb-3">Requirements</h2>
          <div className="space-y-2 text-base">
            {job.requirements.experience && (
              <div>
                <span className="text-gray-400">Experience:</span>
                <p className="text-white">{job.requirements.experience}</p>
              </div>
            )}
            {job.requirements.education && (
              <div>
                <span className="text-gray-400">Education:</span>
                <p className="text-white">{job.requirements.education}</p>
              </div>
            )}
            {job.requirements.certifications.length > 0 && (
              <div>
                <span className="text-gray-400">Certifications:</span>
                <div className="flex flex-wrap gap-2 mt-1">
                  {job.requirements.certifications.map((cert, index) => (
                    <span key={index} className="bg-gray-800 text-white px-3 py-1 rounded text-sm">
                      {cert}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {job.requirements.other && (
              <div>
                <span className="text-gray-400">Other:</span>
                <p className="text-white">{job.requirements.other}</p>
              </div>
            )}
          </div>
        </div>
      )}

      {job.status === 'open' && user?.role === 'tutor' && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-5">
          <h2 className="text-xl font-semibold text-white mb-3">Apply for this Position</h2>
          <form onSubmit={handleApply} className="space-y-4">
            <div>
              <label className="block text-base text-gray-300 mb-1.5">Cover Letter *</label>
              <textarea
                className="w-full px-3 py-2.5 text-base bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                rows="6"
                value={applicationData.coverLetter}
                onChange={(e) => setApplicationData({ ...applicationData, coverLetter: e.target.value })}
                placeholder="Tell the family why you're a great fit for this position..."
                required
              />
            </div>

            <div className="grid md:grid-cols-2 gap-4">
              <div>
                <label className="block text-base text-gray-300 mb-1.5">Your Proposed Rate ($/hour) *</label>
                <input
                  type="number"
                  className="w-full px-3 py-2.5 text-base bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                  value={applicationData.proposedRate}
                  onChange={(e) => setApplicationData({ ...applicationData, proposedRate: e.target.value })}
                  min={job.budget.min}
                  max={job.budget.max}
                  required
                />
              </div>

              <div>
                <label className="block text-base text-gray-300 mb-1.5">Your Availability</label>
                <input
                  type="text"
                  className="w-full px-3 py-2.5 text-base bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                  value={applicationData.availability}
                  onChange={(e) => setApplicationData({ ...applicationData, availability: e.target.value })}
                  placeholder="e.g., Weekdays 3-7pm"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={applying}
              className="w-full bg-white text-black py-3 text-base rounded-lg hover:bg-gray-200 transition font-semibold disabled:opacity-50"
            >
              {applying ? 'Submitting...' : 'Submit Application'}
            </button>
          </form>
        </div>
      )}

      {!user && job.status === 'open' && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-5 text-center">
          <p className="text-base text-gray-300 mb-3">Please login to apply for this position</p>
          <Link to="/login">
            <button className="bg-white text-black px-6 py-2.5 text-base rounded-lg hover:bg-gray-200 transition font-semibold">
              Login to Apply
            </button>
          </Link>
        </div>
      )}

      {user?.role === 'family' && job.status === 'open' && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-5 text-center">
          <p className="text-base text-gray-300">Only tutors can apply to jobs</p>
        </div>
      )}
    </div>
  );
};

export default JobDetail;
