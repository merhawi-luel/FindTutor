import { useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

const PostJob = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    subjects: [],
    grade: '',
    schedule: {
      frequency: '',
      hoursPerWeek: '',
      preferredDays: [],
      preferredTime: ''
    },
    location: {
      type: 'in-person',
      address: '',
      city: '',
      state: ''
    },
    budget: {
      min: '',
      max: '',
      currency: 'USD'
    },
    requirements: {
      experience: '',
      education: '',
      certifications: [],
      other: ''
    }
  });

  const [newSubject, setNewSubject] = useState('');
  const [newCertification, setNewCertification] = useState('');

  const daysOfWeek = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    // Validate required fields
    if (formData.subjects.length === 0) {
      setError('Please add at least one subject');
      setLoading(false);
      return;
    }

    try {
      const { data } = await axios.post('/api/jobs', formData);
      setMessage('Job posted successfully!');
      setTimeout(() => navigate(`/jobs/${data._id}/share`), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to post job');
      console.error('Job posting error:', err);
    } finally {
      setLoading(false);
    }
  };

  const addSubject = () => {
    if (newSubject.trim() && !formData.subjects.includes(newSubject.trim())) {
      setFormData({
        ...formData,
        subjects: [...formData.subjects, newSubject.trim()]
      });
      setNewSubject('');
    }
  };

  const removeSubject = (subject) => {
    setFormData({
      ...formData,
      subjects: formData.subjects.filter(s => s !== subject)
    });
  };

  const toggleDay = (day) => {
    const days = formData.schedule.preferredDays;
    if (days.includes(day)) {
      setFormData({
        ...formData,
        schedule: {
          ...formData.schedule,
          preferredDays: days.filter(d => d !== day)
        }
      });
    } else {
      setFormData({
        ...formData,
        schedule: {
          ...formData.schedule,
          preferredDays: [...days, day]
        }
      });
    }
  };

  const addCertification = () => {
    if (newCertification.trim() && !formData.requirements.certifications.includes(newCertification.trim())) {
      setFormData({
        ...formData,
        requirements: {
          ...formData.requirements,
          certifications: [...formData.requirements.certifications, newCertification.trim()]
        }
      });
      setNewCertification('');
    }
  };

  const removeCertification = (cert) => {
    setFormData({
      ...formData,
      requirements: {
        ...formData.requirements,
        certifications: formData.requirements.certifications.filter(c => c !== cert)
      }
    });
  };

  if (!user || user.role !== 'family') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-white">This page is only available for families.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-6 text-white">Post a Tutoring Job</h1>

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
        {/* Basic Information */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-white">Basic Information</h2>
          
          <div className="mb-4">
            <label className="block text-gray-300 mb-2">Job Title *</label>
            <input
              type="text"
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Math Tutor for High School Student"
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-300 mb-2">Description *</label>
            <textarea
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
              rows="5"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Describe what you're looking for in a tutor..."
              required
            />
          </div>

          <div className="mb-4">
            <label className="block text-gray-300 mb-2">Grade Level *</label>
            <select
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
              value={formData.grade}
              onChange={(e) => setFormData({ ...formData, grade: e.target.value })}
              required
            >
              <option value="">Select grade level</option>
              <option value="Elementary (K-5)">Elementary (K-5)</option>
              <option value="Middle School (6-8)">Middle School (6-8)</option>
              <option value="High School (9-12)">High School (9-12)</option>
              <option value="College">College</option>
              <option value="Adult Education">Adult Education</option>
            </select>
          </div>

          <div>
            <label className="block text-gray-300 mb-2">Subjects Needed *</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={newSubject}
                onChange={(e) => setNewSubject(e.target.value)}
                placeholder="e.g., Mathematics, Physics, English"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addSubject())}
              />
              <button
                type="button"
                onClick={addSubject}
                className="bg-white text-black px-4 py-2 rounded-lg hover:bg-gray-200 transition font-semibold"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.subjects.map((subject, index) => (
                <span
                  key={index}
                  className="bg-gray-800 text-white px-3 py-1 rounded-full flex items-center gap-2"
                >
                  {subject}
                  <button
                    type="button"
                    onClick={() => removeSubject(subject)}
                    className="text-red-400 hover:text-red-300"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Schedule */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-white">Schedule</h2>
          
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-gray-300 mb-2">Frequency</label>
              <select
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={formData.schedule.frequency}
                onChange={(e) => setFormData({
                  ...formData,
                  schedule: { ...formData.schedule, frequency: e.target.value }
                })}
              >
                <option value="">Select frequency</option>
                <option value="Once a week">Once a week</option>
                <option value="Twice a week">Twice a week</option>
                <option value="Three times a week">Three times a week</option>
                <option value="Daily">Daily</option>
                <option value="Flexible">Flexible</option>
              </select>
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Hours per Week</label>
              <input
                type="number"
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={formData.schedule.hoursPerWeek}
                onChange={(e) => setFormData({
                  ...formData,
                  schedule: { ...formData.schedule, hoursPerWeek: e.target.value }
                })}
                placeholder="e.g., 5"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-gray-300 mb-2">Preferred Days</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {daysOfWeek.map(day => (
                <button
                  key={day}
                  type="button"
                  onClick={() => toggleDay(day)}
                  className={`px-3 py-2 rounded-lg transition ${
                    formData.schedule.preferredDays.includes(day)
                      ? 'bg-white text-black'
                      : 'bg-gray-800 text-white hover:bg-gray-700'
                  }`}
                >
                  {day.substring(0, 3)}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-gray-300 mb-2">Preferred Time</label>
            <input
              type="text"
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
              value={formData.schedule.preferredTime}
              onChange={(e) => setFormData({
                ...formData,
                schedule: { ...formData.schedule, preferredTime: e.target.value }
              })}
              placeholder="e.g., 3:00 PM - 5:00 PM"
            />
          </div>
        </div>

        {/* Location */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-white">Location</h2>
          
          <div className="mb-4">
            <label className="block text-gray-300 mb-2">Tutoring Type *</label>
            <select
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
              value={formData.location.type}
              onChange={(e) => setFormData({
                ...formData,
                location: { ...formData.location, type: e.target.value }
              })}
              required
            >
              <option value="in-person">In-Person</option>
              <option value="online">Online</option>
              <option value="hybrid">Hybrid (Both)</option>
            </select>
          </div>

          {(formData.location.type === 'in-person' || formData.location.type === 'hybrid') && (
            <>
              <div className="mb-4">
                <label className="block text-gray-300 mb-2">Address</label>
                <input
                  type="text"
                  className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                  value={formData.location.address}
                  onChange={(e) => setFormData({
                    ...formData,
                    location: { ...formData.location, address: e.target.value }
                  })}
                  placeholder="Street address"
                />
              </div>

              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-300 mb-2">City</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                    value={formData.location.city}
                    onChange={(e) => setFormData({
                      ...formData,
                      location: { ...formData.location, city: e.target.value }
                    })}
                  />
                </div>
                <div>
                  <label className="block text-gray-300 mb-2">State</label>
                  <input
                    type="text"
                    className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                    value={formData.location.state}
                    onChange={(e) => setFormData({
                      ...formData,
                      location: { ...formData.location, state: e.target.value }
                    })}
                  />
                </div>
              </div>
            </>
          )}
        </div>

        {/* Budget */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-white">Budget</h2>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-300 mb-2">Minimum Rate ($/hour)</label>
              <input
                type="number"
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={formData.budget.min}
                onChange={(e) => setFormData({
                  ...formData,
                  budget: { ...formData.budget, min: e.target.value }
                })}
                placeholder="20"
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-2">Maximum Rate ($/hour)</label>
              <input
                type="number"
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={formData.budget.max}
                onChange={(e) => setFormData({
                  ...formData,
                  budget: { ...formData.budget, max: e.target.value }
                })}
                placeholder="50"
              />
            </div>
          </div>
        </div>

        {/* Requirements */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-white">Tutor Requirements</h2>
          
          <div className="mb-4">
            <label className="block text-gray-300 mb-2">Experience Level</label>
            <select
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
              value={formData.requirements.experience}
              onChange={(e) => setFormData({
                ...formData,
                requirements: { ...formData.requirements, experience: e.target.value }
              })}
            >
              <option value="">Any experience level</option>
              <option value="Entry Level (0-1 years)">Entry Level (0-1 years)</option>
              <option value="Intermediate (2-4 years)">Intermediate (2-4 years)</option>
              <option value="Experienced (5+ years)">Experienced (5+ years)</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-gray-300 mb-2">Education Level</label>
            <select
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
              value={formData.requirements.education}
              onChange={(e) => setFormData({
                ...formData,
                requirements: { ...formData.requirements, education: e.target.value }
              })}
            >
              <option value="">Any education level</option>
              <option value="High School">High School</option>
              <option value="Bachelor's Degree">Bachelor's Degree</option>
              <option value="Master's Degree">Master's Degree</option>
              <option value="PhD">PhD</option>
            </select>
          </div>

          <div className="mb-4">
            <label className="block text-gray-300 mb-2">Required Certifications</label>
            <div className="flex gap-2 mb-3">
              <input
                type="text"
                className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={newCertification}
                onChange={(e) => setNewCertification(e.target.value)}
                placeholder="e.g., Teaching License, TEFL"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addCertification())}
              />
              <button
                type="button"
                onClick={addCertification}
                className="bg-white text-black px-4 py-2 rounded-lg hover:bg-gray-200 transition font-semibold"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {formData.requirements.certifications.map((cert, index) => (
                <span
                  key={index}
                  className="bg-gray-800 text-white px-3 py-1 rounded-full flex items-center gap-2"
                >
                  {cert}
                  <button
                    type="button"
                    onClick={() => removeCertification(cert)}
                    className="text-red-400 hover:text-red-300"
                  >
                    ×
                  </button>
                </span>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-gray-300 mb-2">Other Requirements</label>
            <textarea
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
              rows="3"
              value={formData.requirements.other}
              onChange={(e) => setFormData({
                ...formData,
                requirements: { ...formData.requirements, other: e.target.value }
              })}
              placeholder="Any other specific requirements..."
            />
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-white text-black py-3 rounded-lg hover:bg-gray-200 transition font-semibold disabled:opacity-50"
          >
            {loading ? 'Posting...' : 'Post Job'}
          </button>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 transition border border-gray-700"
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default PostJob;
