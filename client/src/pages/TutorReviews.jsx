import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import StarRating from '../components/StarRating';

const TutorReviews = () => {
  const { tutorId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [reviews, setReviews] = useState([]);
  const [stats, setStats] = useState(null);
  const [tutor, setTutor] = useState(null);
  const [canReview, setCanReview] = useState(false);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  useEffect(() => {
    fetchReviews();
    fetchTutor();
    if (user && user.role === 'family') {
      checkCanReview();
    }
  }, [tutorId, page]);

  const fetchReviews = async () => {
    try {
      const { data } = await axios.get(`/api/reviews/tutor/${tutorId}?page=${page}&limit=10`);
      setReviews(data.reviews);
      setStats(data.stats);
      setTotalPages(data.totalPages);
    } catch (err) {
      console.error('Failed to fetch reviews:', err);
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

  const checkCanReview = async () => {
    try {
      const { data } = await axios.get(`/api/reviews/can-review/${tutorId}`);
      setCanReview(data.canReview);
    } catch (err) {
      console.error('Failed to check review eligibility:', err);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-white">Loading reviews...</p>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      {/* Tutor Header */}
      {tutor && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              {tutor.profile.avatar && (
                <img
                  src={tutor.profile.avatar}
                  alt={`${tutor.profile.firstName} ${tutor.profile.lastName}`}
                  className="w-20 h-20 rounded-full object-cover"
                />
              )}
              <div>
                <h1 className="text-2xl font-bold text-white">
                  {tutor.profile.firstName} {tutor.profile.lastName}
                </h1>
                {tutor.tutorProfile?.subjects && (
                  <p className="text-gray-400">
                    {tutor.tutorProfile.subjects.join(', ')}
                  </p>
                )}
              </div>
            </div>
            <button
              onClick={() => navigate(`/tutors/${tutorId}`)}
              className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition border border-gray-700"
            >
              View Profile
            </button>
          </div>
        </div>
      )}

      {/* Rating Summary */}
      {stats && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
          <div className="grid md:grid-cols-2 gap-6">
            {/* Overall Rating */}
            <div className="text-center">
              <div className="text-5xl font-bold text-white mb-2">
                {stats.averageRating.toFixed(1)}
              </div>
              <StarRating rating={Math.round(stats.averageRating)} readonly size="lg" />
              <p className="text-gray-400 mt-2">
                Based on {stats.totalReviews} {stats.totalReviews === 1 ? 'review' : 'reviews'}
              </p>
            </div>

            {/* Detailed Ratings */}
            {stats.detailedAverages && Object.keys(stats.detailedAverages).some(key => stats.detailedAverages[key]) && (
              <div className="space-y-2">
                <h3 className="font-semibold text-white mb-3">Detailed Ratings</h3>
                {[
                  { key: 'communication', label: 'Communication' },
                  { key: 'punctuality', label: 'Punctuality' },
                  { key: 'knowledge', label: 'Knowledge' },
                  { key: 'professionalism', label: 'Professionalism' },
                  { key: 'effectiveness', label: 'Effectiveness' }
                ].map(({ key, label }) => (
                  stats.detailedAverages[key] && (
                    <div key={key} className="flex items-center justify-between">
                      <span className="text-gray-300 text-sm">{label}</span>
                      <div className="flex items-center gap-2">
                        <StarRating rating={Math.round(stats.detailedAverages[key])} readonly size="sm" />
                        <span className="text-white text-sm w-8">
                          {stats.detailedAverages[key].toFixed(1)}
                        </span>
                      </div>
                    </div>
                  )
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Write Review Button */}
      {canReview && (
        <div className="mb-6">
          <button
            onClick={() => navigate(`/tutors/${tutorId}/review`)}
            className="w-full bg-white text-black py-3 rounded-lg hover:bg-gray-200 transition font-semibold"
          >
            Write a Review
          </button>
        </div>
      )}

      {/* Reviews List */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-white mb-4">
          Reviews ({stats?.totalReviews || 0})
        </h2>

        {reviews.length === 0 ? (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 text-center">
            <p className="text-gray-400">No reviews yet. Be the first to review this tutor!</p>
          </div>
        ) : (
          reviews.map((review) => (
            <div key={review._id} className="bg-gray-900 border border-gray-800 rounded-lg p-6">
              {/* Review Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  {review.family?.profile?.avatar && (
                    <img
                      src={review.family.profile.avatar}
                      alt={`${review.family.profile.firstName}`}
                      className="w-12 h-12 rounded-full object-cover"
                    />
                  )}
                  <div>
                    <p className="font-semibold text-white">
                      {review.family?.profile?.firstName} {review.family?.profile?.lastName}
                    </p>
                    <p className="text-sm text-gray-400">{formatDate(review.createdAt)}</p>
                  </div>
                </div>
                <StarRating rating={review.rating} readonly size="md" />
              </div>

              {/* Job Info */}
              {review.job && (
                <p className="text-sm text-gray-400 mb-3">
                  Job: {review.job.title}
                </p>
              )}

              {/* Comment */}
              <p className="text-gray-300 mb-4">{review.comment}</p>

              {/* Detailed Ratings */}
              {review.detailedRatings && Object.values(review.detailedRatings).some(v => v > 0) && (
                <div className="border-t border-gray-800 pt-4 mb-4">
                  <p className="text-sm font-semibold text-white mb-2">Detailed Ratings:</p>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {[
                      { key: 'communication', label: 'Communication' },
                      { key: 'punctuality', label: 'Punctuality' },
                      { key: 'knowledge', label: 'Knowledge' },
                      { key: 'professionalism', label: 'Professionalism' },
                      { key: 'effectiveness', label: 'Effectiveness' }
                    ].map(({ key, label }) => (
                      review.detailedRatings[key] > 0 && (
                        <div key={key} className="flex items-center gap-2">
                          <span className="text-xs text-gray-400">{label}:</span>
                          <StarRating rating={review.detailedRatings[key]} readonly size="sm" />
                        </div>
                      )
                    ))}
                  </div>
                </div>
              )}

              {/* Tutor Response */}
              {review.response && (
                <div className="bg-gray-800 border border-gray-700 rounded-lg p-4 mt-4">
                  <p className="text-sm font-semibold text-white mb-2">
                    Response from {tutor?.profile?.firstName}:
                  </p>
                  <p className="text-gray-300 text-sm">{review.response.text}</p>
                  <p className="text-xs text-gray-500 mt-2">
                    {formatDate(review.response.createdAt)}
                  </p>
                </div>
              )}

              {/* Helpful Button */}
              <div className="flex items-center gap-4 mt-4 pt-4 border-t border-gray-800">
                <button
                  onClick={async () => {
                    try {
                      await axios.post(`/api/reviews/${review._id}/helpful`);
                      fetchReviews();
                    } catch (err) {
                      console.error('Failed to mark as helpful:', err);
                    }
                  }}
                  className="text-sm text-gray-400 hover:text-white transition"
                >
                  👍 Helpful ({review.helpfulVotes})
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex justify-center gap-2 mt-6">
          <button
            onClick={() => setPage(page - 1)}
            disabled={page === 1}
            className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Previous
          </button>
          <span className="px-4 py-2 text-white">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => setPage(page + 1)}
            disabled={page === totalPages}
            className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default TutorReviews;
