import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import StarRating from '../components/StarRating';

const WriteReview = () => {
  const { tutorId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [canReview, setCanReview] = useState(false);
  const [tutor, setTutor] = useState(null);
  const [application, setApplication] = useState(null);

  const [formData, setFormData] = useState({
    rating: 0,
    comment: '',
    detailedRatings: {
      communication: 0,
      punctuality: 0,
      knowledge: 0,
      professionalism: 0,
      effectiveness: 0
    }
  });

  useEffect(() => {
    checkCanReview();
    fetchTutor();
  }, [tutorId]);

  const checkCanReview = async () => {
    try {
      const { data } = await axios.get(`/api/reviews/can-review/${tutorId}`);
      setCanReview(data.canReview);
      setApplication(data.application);
      
      if (!data.canReview) {
        setError(data.reason);
      }
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to check review eligibility');
    } finally {
      setLoading(false);
    }
  };

  const fetchTutor = async () => {
    try {
      const { data } = await axios.get(`/api/users/${tutorId}`);
      setTutor(data);
    } catch (err) {
      console.error('Failed to fetch tutor:', err);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError('');
    setMessage('');

    if (formData.rating === 0) {
      setError('Please select a rating');
      setSubmitting(false);
      return;
    }

    if (formData.comment.trim().length < 10) {
      setError('Comment must be at least 10 characters');
      setSubmitting(false);
      return;
    }

    try {
      await axios.post('/api/reviews', {
        tutorId,
        jobId: application.job,
        rating: formData.rating,
        comment: formData.comment,
        detailedRatings: formData.detailedRatings
      });

      setMessage('Review submitted successfully!');
      setTimeout(() => navigate(`/tutors/${tutorId}`), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit review');
    } finally {
      setSubmitting(false);
    }
  };

  if (!user || user.role !== 'family') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-white">Only families can write reviews.</p>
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

  if (!canReview) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="bg-red-900 border border-red-700 text-red-200 px-6 py-4 rounded-lg">
          <h2 className="text-xl font-semibold mb-2">Cannot Write Review</h2>
          <p>{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 bg-white text-black px-4 py-2 rounded-lg hover:bg-gray-200 transition"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6 text-white">Write a Review</h1>

      {tutor && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
          <div className="flex items-center gap-4">
            {tutor.profile.avatar && (
              <img
                src={tutor.profile.avatar}
                alt={`${tutor.profile.firstName} ${tutor.profile.lastName}`}
                className="w-16 h-16 rounded-full object-cover"
              />
            )}
            <div>
              <h2 className="text-xl font-semibold text-white">
                {tutor.profile.firstName} {tutor.profile.lastName}
              </h2>
              {tutor.tutorProfile?.subjects && (
                <p className="text-gray-400">
                  {tutor.tutorProfile.subjects.join(', ')}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {message && (
        <div className="bg-green-900 border border-green-700 text-green-200 px-4 py-3 rounded mb-4">
          {message}
        </div>
      )}

      {error && (
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-3 rounded mb-4">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Overall Rating */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h3 className="text-xl font-semibold mb-4 text-white">Overall Rating *</h3>
          <StarRating
            rating={formData.rating}
            onRatingChange={(rating) => setFormData({ ...formData, rating })}
            size="xl"
          />
        </div>

        {/* Detailed Ratings */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h3 className="text-xl font-semibold mb-4 text-white">Detailed Ratings (Optional)</h3>
          <div className="space-y-4">
            {[
              { key: 'communication', label: 'Communication' },
              { key: 'punctuality', label: 'Punctuality' },
              { key: 'knowledge', label: 'Subject Knowledge' },
              { key: 'professionalism', label: 'Professionalism' },
              { key: 'effectiveness', label: 'Teaching Effectiveness' }
            ].map(({ key, label }) => (
              <div key={key} className="flex items-center justify-between">
                <label className="text-gray-300 w-48">{label}</label>
                <StarRating
                  rating={formData.detailedRatings[key]}
                  onRatingChange={(rating) =>
                    setFormData({
                      ...formData,
                      detailedRatings: { ...formData.detailedRatings, [key]: rating }
                    })
                  }
                  size="md"
                />
              </div>
            ))}
          </div>
        </div>

        {/* Comment */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h3 className="text-xl font-semibold mb-4 text-white">Your Review *</h3>
          <textarea
            className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
            rows="6"
            value={formData.comment}
            onChange={(e) => setFormData({ ...formData, comment: e.target.value })}
            placeholder="Share your experience working with this tutor... (minimum 10 characters)"
            required
          />
          <p className="text-sm text-gray-400 mt-2">
            {formData.comment.length} / 1000 characters
          </p>
        </div>

        {/* Guidelines */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h3 className="text-lg font-semibold mb-3 text-white">Review Guidelines</h3>
          <ul className="text-gray-300 space-y-2 text-sm">
            <li>• Be honest and constructive in your feedback</li>
            <li>• Focus on your personal experience</li>
            <li>• Avoid offensive language or personal attacks</li>
            <li>• Include specific examples when possible</li>
            <li>• Reviews help other families make informed decisions</li>
          </ul>
        </div>

        {/* Submit Buttons */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={submitting}
            className="flex-1 bg-white text-black py-3 rounded-lg hover:bg-gray-200 transition font-semibold disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Review'}
          </button>
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition border border-gray-700"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default WriteReview;
