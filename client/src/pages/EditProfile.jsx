import { useState, useContext, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

const EditProfile = () => {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    profile: {
      phone: '',
      telegram: '',
      bio: '',
      location: {
        city: '',
        state: '',
        country: ''
      }
    },
    tutorProfile: {
      subjects: [],
      grades: [],
      hourlyRate: '',
      availability: '',
      experience: [],
      education: [],
      certifications: [],
      achievements: []
    }
  });

  const [newSubject, setNewSubject] = useState('');
  const [newGrade, setNewGrade] = useState('');
  const [uploadingDoc, setUploadingDoc] = useState(false);

  useEffect(() => {
    if (user) {
      setFormData({
        profile: {
          phone: user.profile?.phone || '',
          telegram: user.profile?.telegram || '',
          bio: user.profile?.bio || '',
          location: {
            city: user.profile?.location?.city || '',
            state: user.profile?.location?.state || '',
            country: user.profile?.location?.country || ''
          }
        },
        tutorProfile: {
          subjects: user.tutorProfile?.subjects || [],
          grades: user.tutorProfile?.grades || [],
          hourlyRate: user.tutorProfile?.hourlyRate || '',
          availability: user.tutorProfile?.availability || '',
          experience: user.tutorProfile?.experience || [],
          education: user.tutorProfile?.education || [],
          certifications: user.tutorProfile?.certifications || [],
          achievements: user.tutorProfile?.achievements || []
        }
      });
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setMessage('');

    try {
      await axios.put('/api/users/profile', formData);
      setMessage('Profile updated successfully!');
      setTimeout(() => navigate('/dashboard'), 2000);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const addSubject = () => {
    if (newSubject.trim() && !formData.tutorProfile.subjects.includes(newSubject.trim())) {
      setFormData({
        ...formData,
        tutorProfile: {
          ...formData.tutorProfile,
          subjects: [...formData.tutorProfile.subjects, newSubject.trim()]
        }
      });
      setNewSubject('');
    }
  };

  const removeSubject = (subject) => {
    setFormData({
      ...formData,
      tutorProfile: {
        ...formData.tutorProfile,
        subjects: formData.tutorProfile.subjects.filter(s => s !== subject)
      }
    });
  };

  const addGrade = () => {
    if (newGrade.trim() && !formData.tutorProfile.grades.includes(newGrade.trim())) {
      setFormData({
        ...formData,
        tutorProfile: {
          ...formData.tutorProfile,
          grades: [...formData.tutorProfile.grades, newGrade.trim()]
        }
      });
      setNewGrade('');
    }
  };

  const removeGrade = (grade) => {
    setFormData({
      ...formData,
      tutorProfile: {
        ...formData.tutorProfile,
        grades: formData.tutorProfile.grades.filter(g => g !== grade)
      }
    });
  };

  const addExperience = () => {
    setFormData({
      ...formData,
      tutorProfile: {
        ...formData.tutorProfile,
        experience: [
          ...formData.tutorProfile.experience,
          { title: '', organization: '', startDate: '', endDate: '', description: '', current: false }
        ]
      }
    });
  };

  const updateExperience = (index, field, value) => {
    const updated = [...formData.tutorProfile.experience];
    updated[index][field] = value;
    setFormData({
      ...formData,
      tutorProfile: { ...formData.tutorProfile, experience: updated }
    });
  };

  const removeExperience = (index) => {
    setFormData({
      ...formData,
      tutorProfile: {
        ...formData.tutorProfile,
        experience: formData.tutorProfile.experience.filter((_, i) => i !== index)
      }
    });
  };

  const addEducation = () => {
    setFormData({
      ...formData,
      tutorProfile: {
        ...formData.tutorProfile,
        education: [
          ...formData.tutorProfile.education,
          { institution: '', degree: '', field: '', graduationYear: '' }
        ]
      }
    });
  };

  const updateEducation = (index, field, value) => {
    const updated = [...formData.tutorProfile.education];
    updated[index][field] = value;
    setFormData({
      ...formData,
      tutorProfile: { ...formData.tutorProfile, education: updated }
    });
  };

  const removeEducation = (index) => {
    setFormData({
      ...formData,
      tutorProfile: {
        ...formData.tutorProfile,
        education: formData.tutorProfile.education.filter((_, i) => i !== index)
      }
    });
  };

  const handleFileUpload = async (e, type) => {
    const file = e.target.files[0];
    if (!file) return;

    setUploadingDoc(true);
    const formDataFile = new FormData();
    formDataFile.append('file', file);

    try {
      const { data } = await axios.post('/api/users/upload', formDataFile, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });

      if (type === 'certification') {
        setFormData({
          ...formData,
          tutorProfile: {
            ...formData.tutorProfile,
            certifications: [
              ...formData.tutorProfile.certifications,
              { name: file.name, fileUrl: data.fileUrl, date: new Date().toISOString() }
            ]
          }
        });
      } else if (type === 'achievement') {
        setFormData({
          ...formData,
          tutorProfile: {
            ...formData.tutorProfile,
            achievements: [
              ...formData.tutorProfile.achievements,
              { title: file.name, fileUrl: data.fileUrl, date: new Date().toISOString() }
            ]
          }
        });
      } else if (type === 'resume') {
        setFormData({
          ...formData,
          tutorProfile: {
            ...formData.tutorProfile,
            resume: data.fileUrl
          }
        });
      }

      setMessage('File uploaded successfully!');
      setTimeout(() => setMessage(''), 3000);
    } catch (err) {
      setError('Failed to upload file');
    } finally {
      setUploadingDoc(false);
    }
  };

  const removeCertification = (index) => {
    setFormData({
      ...formData,
      tutorProfile: {
        ...formData.tutorProfile,
        certifications: formData.tutorProfile.certifications.filter((_, i) => i !== index)
      }
    });
  };

  const removeAchievement = (index) => {
    setFormData({
      ...formData,
      tutorProfile: {
        ...formData.tutorProfile,
        achievements: formData.tutorProfile.achievements.filter((_, i) => i !== index)
      }
    });
  };

  if (!user || user.role !== 'tutor') {
    return (
      <div className="max-w-7xl mx-auto px-4 py-8">
        <p className="text-white">This page is only available for tutors.</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-3xl font-bold mb-6 text-white">Complete Your Profile</h1>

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
        {/* Contact Information */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-white">Contact Information</h2>
          
          <div className="grid md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-gray-300 mb-2">Phone Number</label>
              <input
                type="tel"
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={formData.profile.phone}
                onChange={(e) => setFormData({
                  ...formData,
                  profile: { ...formData.profile, phone: e.target.value }
                })}
                placeholder="+1 234 567 8900"
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Telegram Username</label>
              <input
                type="text"
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={formData.profile.telegram}
                onChange={(e) => setFormData({
                  ...formData,
                  profile: { ...formData.profile, telegram: e.target.value }
                })}
                placeholder="@username"
              />
            </div>
          </div>

          <div className="mb-4">
            <label className="block text-gray-300 mb-2">Bio</label>
            <textarea
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
              rows="4"
              value={formData.profile.bio}
              onChange={(e) => setFormData({
                ...formData,
                profile: { ...formData.profile, bio: e.target.value }
              })}
              placeholder="Tell families about yourself..."
            />
          </div>

          <div className="grid md:grid-cols-3 gap-4">
            <div>
              <label className="block text-gray-300 mb-2">City</label>
              <input
                type="text"
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={formData.profile.location.city}
                onChange={(e) => setFormData({
                  ...formData,
                  profile: {
                    ...formData.profile,
                    location: { ...formData.profile.location, city: e.target.value }
                  }
                })}
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-2">State</label>
              <input
                type="text"
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={formData.profile.location.state}
                onChange={(e) => setFormData({
                  ...formData,
                  profile: {
                    ...formData.profile,
                    location: { ...formData.profile.location, state: e.target.value }
                  }
                })}
              />
            </div>
            <div>
              <label className="block text-gray-300 mb-2">Country</label>
              <input
                type="text"
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={formData.profile.location.country}
                onChange={(e) => setFormData({
                  ...formData,
                  profile: {
                    ...formData.profile,
                    location: { ...formData.profile.location, country: e.target.value }
                  }
                })}
              />
            </div>
          </div>
        </div>

        {/* Subjects & Grades */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-white">Subjects I Can Tutor</h2>
          
          <div className="flex gap-2 mb-4">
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

          <div className="flex flex-wrap gap-2 mb-6">
            {formData.tutorProfile.subjects.map((subject, index) => (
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

          <h2 className="text-xl font-semibold mb-4 text-white">Grade Levels</h2>
          
          <div className="flex gap-2 mb-4">
            <input
              type="text"
              className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
              value={newGrade}
              onChange={(e) => setNewGrade(e.target.value)}
              placeholder="e.g., Elementary, High School, College"
              onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addGrade())}
            />
            <button
              type="button"
              onClick={addGrade}
              className="bg-white text-black px-4 py-2 rounded-lg hover:bg-gray-200 transition font-semibold"
            >
              Add
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {formData.tutorProfile.grades.map((grade, index) => (
              <span
                key={index}
                className="bg-gray-800 text-white px-3 py-1 rounded-full flex items-center gap-2"
              >
                {grade}
                <button
                  type="button"
                  onClick={() => removeGrade(grade)}
                  className="text-red-400 hover:text-red-300"
                >
                  ×
                </button>
              </span>
            ))}
          </div>
        </div>

        {/* Rate & Availability */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-white">Rate & Availability</h2>
          
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-gray-300 mb-2">Hourly Rate ($)</label>
              <input
                type="number"
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={formData.tutorProfile.hourlyRate}
                onChange={(e) => setFormData({
                  ...formData,
                  tutorProfile: { ...formData.tutorProfile, hourlyRate: e.target.value }
                })}
                placeholder="50"
              />
            </div>

            <div>
              <label className="block text-gray-300 mb-2">Availability</label>
              <input
                type="text"
                className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                value={formData.tutorProfile.availability}
                onChange={(e) => setFormData({
                  ...formData,
                  tutorProfile: { ...formData.tutorProfile, availability: e.target.value }
                })}
                placeholder="Weekdays 3-7pm, Weekends"
              />
            </div>
          </div>
        </div>

        {/* Experience */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white">Experience</h2>
            <button
              type="button"
              onClick={addExperience}
              className="bg-white text-black px-4 py-2 rounded-lg hover:bg-gray-200 transition font-semibold text-sm"
            >
              + Add Experience
            </button>
          </div>

          {formData.tutorProfile.experience.map((exp, index) => (
            <div key={index} className="mb-4 p-4 bg-gray-800 rounded-lg border border-gray-700">
              <div className="grid md:grid-cols-2 gap-4 mb-3">
                <input
                  type="text"
                  className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                  placeholder="Job Title"
                  value={exp.title}
                  onChange={(e) => updateExperience(index, 'title', e.target.value)}
                />
                <input
                  type="text"
                  className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                  placeholder="Organization"
                  value={exp.organization}
                  onChange={(e) => updateExperience(index, 'organization', e.target.value)}
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4 mb-3">
                <input
                  type="date"
                  className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                  placeholder="Start Date"
                  value={exp.startDate}
                  onChange={(e) => updateExperience(index, 'startDate', e.target.value)}
                />
                <input
                  type="date"
                  className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                  placeholder="End Date"
                  value={exp.endDate}
                  onChange={(e) => updateExperience(index, 'endDate', e.target.value)}
                  disabled={exp.current}
                />
              </div>
              <textarea
                className="w-full px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white mb-3"
                rows="3"
                placeholder="Description"
                value={exp.description}
                onChange={(e) => updateExperience(index, 'description', e.target.value)}
              />
              <div className="flex justify-between items-center">
                <label className="flex items-center text-gray-300">
                  <input
                    type="checkbox"
                    className="mr-2"
                    checked={exp.current}
                    onChange={(e) => updateExperience(index, 'current', e.target.checked)}
                  />
                  Currently working here
                </label>
                <button
                  type="button"
                  onClick={() => removeExperience(index)}
                  className="text-red-400 hover:text-red-300"
                >
                  Remove
                </button>
              </div>
            </div>
          ))}
        </div>

        {/* Education */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-xl font-semibold text-white">Education</h2>
            <button
              type="button"
              onClick={addEducation}
              className="bg-white text-black px-4 py-2 rounded-lg hover:bg-gray-200 transition font-semibold text-sm"
            >
              + Add Education
            </button>
          </div>

          {formData.tutorProfile.education.map((edu, index) => (
            <div key={index} className="mb-4 p-4 bg-gray-800 rounded-lg border border-gray-700">
              <div className="grid md:grid-cols-2 gap-4 mb-3">
                <input
                  type="text"
                  className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                  placeholder="Institution"
                  value={edu.institution}
                  onChange={(e) => updateEducation(index, 'institution', e.target.value)}
                />
                <input
                  type="text"
                  className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                  placeholder="Degree"
                  value={edu.degree}
                  onChange={(e) => updateEducation(index, 'degree', e.target.value)}
                />
              </div>
              <div className="grid md:grid-cols-2 gap-4 mb-3">
                <input
                  type="text"
                  className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                  placeholder="Field of Study"
                  value={edu.field}
                  onChange={(e) => updateEducation(index, 'field', e.target.value)}
                />
                <input
                  type="number"
                  className="px-3 py-2 bg-gray-900 border border-gray-700 rounded-lg focus:outline-none focus:ring-2 focus:ring-white text-white"
                  placeholder="Graduation Year"
                  value={edu.graduationYear}
                  onChange={(e) => updateEducation(index, 'graduationYear', e.target.value)}
                />
              </div>
              <button
                type="button"
                onClick={() => removeEducation(index)}
                className="text-red-400 hover:text-red-300"
              >
                Remove
              </button>
            </div>
          ))}
        </div>

        {/* Documents Upload */}
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
          <h2 className="text-xl font-semibold mb-4 text-white">Documents</h2>

          {/* Resume */}
          <div className="mb-6">
            <label className="block text-gray-300 mb-2">Resume/CV</label>
            <input
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={(e) => handleFileUpload(e, 'resume')}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-white file:text-black hover:file:bg-gray-200"
              disabled={uploadingDoc}
            />
            {formData.tutorProfile.resume && (
              <p className="text-green-400 mt-2">✓ Resume uploaded</p>
            )}
          </div>

          {/* Certifications */}
          <div className="mb-6">
            <label className="block text-gray-300 mb-2">Certifications</label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => handleFileUpload(e, 'certification')}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-white file:text-black hover:file:bg-gray-200"
              disabled={uploadingDoc}
            />
            <div className="mt-3 space-y-2">
              {formData.tutorProfile.certifications.map((cert, index) => (
                <div key={index} className="flex justify-between items-center bg-gray-800 p-2 rounded">
                  <span className="text-gray-300">{cert.name}</span>
                  <button
                    type="button"
                    onClick={() => removeCertification(index)}
                    className="text-red-400 hover:text-red-300"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Achievements */}
          <div>
            <label className="block text-gray-300 mb-2">Achievements & Awards</label>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png"
              onChange={(e) => handleFileUpload(e, 'achievement')}
              className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white file:mr-4 file:py-2 file:px-4 file:rounded file:border-0 file:bg-white file:text-black hover:file:bg-gray-200"
              disabled={uploadingDoc}
            />
            <div className="mt-3 space-y-2">
              {formData.tutorProfile.achievements.map((achievement, index) => (
                <div key={index} className="flex justify-between items-center bg-gray-800 p-2 rounded">
                  <span className="text-gray-300">{achievement.title}</span>
                  <button
                    type="button"
                    onClick={() => removeAchievement(index)}
                    className="text-red-400 hover:text-red-300"
                  >
                    Remove
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Submit Button */}
        <div className="flex gap-4">
          <button
            type="submit"
            disabled={loading || uploadingDoc}
            className="flex-1 bg-white text-black py-3 rounded-lg hover:bg-gray-200 transition font-semibold disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save Profile'}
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

export default EditProfile;
