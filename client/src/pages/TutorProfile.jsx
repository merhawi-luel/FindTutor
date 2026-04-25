import { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';
import StarRating from '../components/StarRating';

const TutorProfile = () => {
  const { tutorId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  const [loading, setLoading] = useState(true);
  const [tutor, setTutor] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchTutor();
  }, [tutorId]);

  const fetchTutor = async () => {
    try {
      const { data } = await axios.get(`/api/users/${tutorId}`);
      setTutor(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to load tutor profile');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-white">Loading...</p>
      </div>
    );
  }

  if (error || !tutor) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-red-400">{error || 'Tutor not found'}</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 py-8">
      {/* Header with Rating */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-6">
            {tutor.profile.avatar && (
              <img
                src={tutor.profile.avatar}
                alt={`${tutor.profile.firstName} ${tutor.profile.lastName}`}
                className="w-24 h-24 rounded-full object-cover"
              />
            )}
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">
                {tutor.profile.firstName} {tutor.profile.lastName}
              </h1>
              {tutor.tutorProfile?.subjects && (
                <p className="text-gray-400 mb-3">
                  {tutor.tutorProfile.subjects.join(', ')}
                </p>
              )}
              {/* Rating Display */}
              {tutor.tutorProfile?.totalReviews > 0 ? (
                <div className="flex items-center gap-3">
                  <StarRating 
                    rating={Math.round(tutor.tutorProfile.averageRating)} 
                    readonly 
                    size="md" 
                  />
                  <span className="text-white font-semibold">
                    {tutor.tutorProfile.averageRating.toFixed(1)}
                  </span>
                  <button
                    onClick={() => navigate(`/tutors/${tutorId}/reviews`)}
                    className="text-blue-400 hover:text-blue-300 underline"
                  >
                    ({tutor.tutorProfile.totalReviews} {tutor.tutorProfile.totalReviews === 1 ? 'review' : 'reviews'})
                  </button>
                </div>
              ) : (
                <p className="text-gray-500">No reviews yet</p>
              )}
            </div>
          </div>
          <button
            onClick={() => navigate(`/tutors/${tutorId}/reviews`)}
            className="px-4 py-2 bg-white text-black rounded-lg hover:bg-gray-200 transition font-semibold"
          >
            View Reviews
          </button>
        </div>
      </div>

      {/* Bio */}
      {tutor.profile.bio && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-3 text-white">About</h2>
          <p className="text-gray-300">{tutor.profile.bio}</p>
        </div>
      )}

      {/* Experience */}
      {tutor.tutorProfile?.experience && tutor.tutorProfile.experience.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-white">Experience</h2>
          <div className="space-y-4">
            {tutor.tutorProfile.experience.map((exp, index) => (
              <div key={index} className="border-l-2 border-gray-700 pl-4">
                <h3 className="font-semibold text-white">{exp.title}</h3>
                <p className="text-gray-400">{exp.organization}</p>
                <p className="text-sm text-gray-500">
                  {new Date(exp.startDate).getFullYear()} - {exp.current ? 'Present' : new Date(exp.endDate).getFullYear()}
                </p>
                {exp.description && (
                  <p className="text-gray-300 mt-2">{exp.description}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Education */}
      {tutor.tutorProfile?.education && tutor.tutorProfile.education.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-white">Education</h2>
          <div className="space-y-3">
            {tutor.tutorProfile.education.map((edu, index) => (
              <div key={index}>
                <h3 className="font-semibold text-white">{edu.degree} in {edu.field}</h3>
                <p className="text-gray-400">{edu.institution}</p>
                <p className="text-sm text-gray-500">{edu.graduationYear}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Subjects & Grades */}
      <div className="grid md:grid-cols-2 gap-6 mb-6">
        {tutor.tutorProfile?.subjects && tutor.tutorProfile.subjects.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-3 text-white">Subjects</h2>
            <div className="flex flex-wrap gap-2">
              {tutor.tutorProfile.subjects.map((subject, index) => (
                <span
                  key={index}
                  className="bg-gray-800 text-white px-3 py-1 rounded-full text-sm"
                >
                  {subject}
                </span>
              ))}
            </div>
          </div>
        )}

        {tutor.tutorProfile?.grades && tutor.tutorProfile.grades.length > 0 && (
          <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
            <h2 className="text-xl font-semibold mb-3 text-white">Grade Levels</h2>
            <div className="flex flex-wrap gap-2">
              {tutor.tutorProfile.grades.map((grade, index) => (
                <span
                  key={index}
                  className="bg-gray-800 text-white px-3 py-1 rounded-full text-sm"
                >
                  {grade}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Certifications */}
      {tutor.tutorProfile?.certifications && tutor.tutorProfile.certifications.length > 0 && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold mb-4 text-white">Certifications</h2>
          <div className="space-y-3">
            {tutor.tutorProfile.certifications.map((cert, index) => (
              <div key={index}>
                <h3 className="font-semibold text-white">{cert.name}</h3>
                <p className="text-gray-400">{cert.issuer}</p>
                {cert.date && (
                  <p className="text-sm text-gray-500">
                    {new Date(cert.date).toLocaleDateString()}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Contact Info (if shared) */}
      {tutor.profile.phone || tutor.profile.telegram && (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-white">Contact Information</h2>
          <div className="space-y-2 text-gray-300">
            {tutor.profile.phone && (
              <p>Phone: {tutor.profile.phone}</p>
            )}
            {tutor.profile.telegram && (
              <p>Telegram: @{tutor.profile.telegram}</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default TutorProfile;
