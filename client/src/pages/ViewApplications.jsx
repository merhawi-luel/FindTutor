import { useState, useEffect, useContext } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { AuthContext } from '../context/AuthContext';
import axios from 'axios';

const ViewApplications = () => {
  const { jobId } = useParams();
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [job, setJob] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [selectedApp, setSelectedApp] = useState(null);

  useEffect(() => {
    fetchJobAndApplications();
  }, [jobId]);

  const fetchJobAndApplications = async () => {
    try {
      const [jobRes, appsRes] = await Promise.all([
        axios.get(`/api/jobs/${jobId}`),
        axios.get(`/api/applications/job/${jobId}`)
      ]);
      
      setJob(jobRes.data);
      setApplications(appsRes.data);
    } catch (err) {
      setError('Failed to load applications');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const updateApplicationStatus = async (appId, status, notes = '') => {
    try {
      await axios.patch(`/api/applications/${appId}/status`, { status, notes });
      
      // Update local state
      setApplications(applications.map(app => 
        app._id === appId ? { ...app, status, notes } : app
      ));
      
      // If accepting, notify tutor
      if (status === 'accepted') {
        alert('Application accepted! The tutor will be notified.');
      }
    } catch (err) {
      alert('Failed to update application status');
    }
  };

  const requestContactInfo = async (appId) => {
    try {
      await axios.post(`/api/applications/${appId}/request-contact`);
      alert('Contact information request sent to the tutor. They will be notified.');
      
      // Update local state
      setApplications(applications.map(app => 
        app._id === appId ? { ...app, contactRequested: true } : app
      ));
    } catch (err) {
      alert('Failed to request contact information');
    }
  };

  if (loading) {
    return (
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <p className="text-base text-white">Loading applications...</p>
      </div>
    );
  }

  if (error || !job) {
    return (
      <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
        <div className="bg-red-900 border border-red-700 text-red-200 px-4 py-2.5 text-base rounded mb-4">
          {error || 'Job not found'}
        </div>
        <Link to="/jobs/my-jobs" className="text-white hover:underline">
          ← Back to My Jobs
        </Link>
      </div>
    );
  }

  return (
    <div className="w-full max-w-6xl mx-auto px-4 sm:px-6 py-4 sm:py-6">
      <Link to="/jobs/my-jobs" className="text-sm sm:text-base text-gray-400 hover:text-white mb-3 inline-block">
        ← Back to My Jobs
      </Link>

      <div className="bg-gray-900 border border-gray-800 rounded-lg p-4 sm:p-5 mb-4">
        <h1 className="text-2xl sm:text-3xl font-bold text-white mb-2">{job.title}</h1>
        <p className="text-sm sm:text-base text-gray-400">
          {applications.length} application{applications.length !== 1 ? 's' : ''} received
        </p>
      </div>

      {applications.length === 0 ? (
        <div className="bg-gray-900 border border-gray-800 rounded-lg p-8 text-center">
          <p className="text-base text-gray-400">No applications yet.</p>
        </div>
      ) : (
        <div className="space-y-4">
          {applications.map(app => (
            <div key={app._id} className="bg-gray-900 border border-gray-800 rounded-lg p-4 sm:p-5">
              <div className="flex flex-col sm:flex-row justify-between items-start gap-3 mb-4">
                <div className="flex-1 min-w-0">
                  <h2 className="text-lg sm:text-xl font-semibold text-white mb-1">
                    {app.tutor.profile.firstName} {app.tutor.profile.lastName}
                  </h2>
                  <div className="flex flex-wrap gap-2 mb-2">
                    {app.tutor.tutorProfile?.subjects?.slice(0, 3).map((subject, index) => (
                      <span key={index} className="bg-gray-800 text-gray-300 px-2 py-1 rounded text-xs sm:text-sm">
                        {subject}
                      </span>
                    ))}
                  </div>
                  <p className="text-sm sm:text-base text-gray-400">
                    Rate: ${app.proposedRate}/hr
                    {app.tutor.tutorProfile?.hourlyRate && 
                      ` (Usually $${app.tutor.tutorProfile.hourlyRate}/hr)`
                    }
                  </p>
                </div>
                <div className="flex flex-col gap-2 w-full sm:w-auto">
                  <span className={`px-3 py-1 rounded-full text-xs sm:text-sm font-semibold text-center ${
                    app.status === 'pending' ? 'bg-yellow-900 text-yellow-200' :
                    app.status === 'reviewed' ? 'bg-blue-900 text-blue-200' :
                    app.status === 'shortlisted' ? 'bg-purple-900 text-purple-200' :
                    app.status === 'accepted' ? 'bg-green-900 text-green-200' :
                    'bg-red-900 text-red-200'
                  }`}>
                    {app.status.charAt(0).toUpperCase() + app.status.slice(1)}
                  </span>
                  <button
                    onClick={() => setSelectedApp(selectedApp?._id === app._id ? null : app)}
                    className="bg-white text-black px-4 py-2 text-sm sm:text-base rounded hover:bg-gray-200 transition font-semibold"
                  >
                    {selectedApp?._id === app._id ? 'Hide Details' : 'View Details'}
                  </button>
                </div>
              </div>

              {selectedApp?._id === app._id && (
                <div className="border-t border-gray-800 pt-4 mt-4 space-y-4">
                  {/* Cover Letter */}
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-white mb-2">Cover Letter</h3>
                    <p className="text-sm sm:text-base text-gray-300 whitespace-pre-wrap">{app.coverLetter}</p>
                  </div>

                  {/* Availability */}
                  {app.availability && (
                    <div>
                      <h3 className="text-base sm:text-lg font-semibold text-white mb-2">Availability</h3>
                      <p className="text-sm sm:text-base text-gray-300">{app.availability}</p>
                    </div>
                  )}

                  {/* Tutor Profile */}
                  <div>
                    <h3 className="text-base sm:text-lg font-semibold text-white mb-2">Tutor Profile</h3>
                    
                    {/* Bio */}
                    {app.tutor.profile.bio && (
                      <div className="mb-3">
                        <p className="text-sm sm:text-base text-gray-300">{app.tutor.profile.bio}</p>
                      </div>
                    )}

                    {/* Location */}
                    {app.tutor.profile.location?.city && (
                      <div className="mb-3">
                        <span className="text-sm text-gray-400">Location: </span>
                        <span className="text-sm sm:text-base text-white">
                          {app.tutor.profile.location.city}, {app.tutor.profile.location.state}
                        </span>
                      </div>
                    )}

                    {/* Subjects */}
                    {app.tutor.tutorProfile?.subjects?.length > 0 && (
                      <div className="mb-3">
                        <span className="text-sm text-gray-400">Subjects: </span>
                        <div className="flex flex-wrap gap-2 mt-1">
                          {app.tutor.tutorProfile.subjects.map((subject, index) => (
                            <span key={index} className="bg-gray-800 text-white px-2 py-1 rounded text-xs sm:text-sm">
                              {subject}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Education */}
                    {app.tutor.tutorProfile?.education?.length > 0 && (
                      <div className="mb-3">
                        <h4 className="text-sm sm:text-base font-semibold text-white mb-2">Education</h4>
                        {app.tutor.tutorProfile.education.map((edu, index) => (
                          <div key={index} className="bg-gray-800 rounded p-3 mb-2">
                            <p className="text-sm sm:text-base text-white font-semibold">{edu.degree} in {edu.field}</p>
                            <p className="text-xs sm:text-sm text-gray-400">{edu.institution} • {edu.graduationYear}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Experience */}
                    {app.tutor.tutorProfile?.experience?.length > 0 && (
                      <div className="mb-3">
                        <h4 className="text-sm sm:text-base font-semibold text-white mb-2">Experience</h4>
                        {app.tutor.tutorProfile.experience.map((exp, index) => (
                          <div key={index} className="bg-gray-800 rounded p-3 mb-2">
                            <p className="text-sm sm:text-base text-white font-semibold">{exp.title}</p>
                            <p className="text-xs sm:text-sm text-gray-400">{exp.organization}</p>
                            <p className="text-xs sm:text-sm text-gray-300 mt-1">{exp.description}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Certifications */}
                    {app.tutor.tutorProfile?.certifications?.length > 0 && (
                      <div className="mb-3">
                        <h4 className="text-sm sm:text-base font-semibold text-white mb-2">Certifications</h4>
                        <div className="space-y-2">
                          {app.tutor.tutorProfile.certifications.map((cert, index) => (
                            <div key={index} className="flex justify-between items-center bg-gray-800 rounded p-2">
                              <span className="text-xs sm:text-sm text-white">{cert.name}</span>
                              {cert.fileUrl && (
                                <a href={cert.fileUrl} target="_blank" rel="noopener noreferrer" 
                                   className="text-xs sm:text-sm text-blue-400 hover:underline">
                                  View
                                </a>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Resume */}
                    {app.tutor.tutorProfile?.resume && (
                      <div className="mb-3">
                        <a href={app.tutor.tutorProfile.resume} target="_blank" rel="noopener noreferrer"
                           className="inline-block bg-blue-600 text-white px-4 py-2 text-sm sm:text-base rounded hover:bg-blue-700 transition">
                          📄 Download Resume/CV
                        </a>
                      </div>
                    )}
                  </div>

                  {/* Contact Information */}
                  <div className="bg-gray-800 rounded-lg p-4">
                    <h3 className="text-base sm:text-lg font-semibold text-white mb-3">Contact Information</h3>
                    
                    {app.contactShared ? (
                      <div className="space-y-2 text-sm sm:text-base">
                        <p className="text-gray-300">
                          <strong className="text-white">Email:</strong> {app.tutor.email}
                        </p>
                        {app.tutor.profile.phone && (
                          <p className="text-gray-300">
                            <strong className="text-white">Phone:</strong> {app.tutor.profile.phone}
                          </p>
                        )}
                        {app.tutor.profile.telegram && (
                          <p className="text-gray-300">
                            <strong className="text-white">Telegram:</strong> {app.tutor.profile.telegram}
                          </p>
                        )}
                      </div>
                    ) : (
                      <div>
                        <p className="text-sm sm:text-base text-gray-400 mb-3">
                          Contact information will be shared once the tutor approves your request.
                        </p>
                        {app.contactRequested ? (
                          <p className="text-sm sm:text-base text-yellow-400">
                            ⏳ Contact request sent. Waiting for tutor's approval.
                          </p>
                        ) : (
                          <button
                            onClick={() => requestContactInfo(app._id)}
                            className="bg-blue-600 text-white px-4 py-2 text-sm sm:text-base rounded hover:bg-blue-700 transition font-semibold"
                          >
                            Request Contact Information
                          </button>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-col sm:flex-row gap-2 sm:gap-3 pt-3">
                    {app.status === 'pending' && (
                      <>
                        <button
                          onClick={() => updateApplicationStatus(app._id, 'reviewed')}
                          className="flex-1 bg-blue-600 text-white px-4 py-2 text-sm sm:text-base rounded hover:bg-blue-700 transition font-semibold"
                        >
                          Mark as Reviewed
                        </button>
                        <button
                          onClick={() => updateApplicationStatus(app._id, 'shortlisted')}
                          className="flex-1 bg-purple-600 text-white px-4 py-2 text-sm sm:text-base rounded hover:bg-purple-700 transition font-semibold"
                        >
                          Shortlist
                        </button>
                      </>
                    )}
                    
                    {(app.status === 'reviewed' || app.status === 'shortlisted') && (
                      <>
                        <button
                          onClick={() => updateApplicationStatus(app._id, 'accepted', 'Congratulations! We would like to move forward with you.')}
                          className="flex-1 bg-green-600 text-white px-4 py-2 text-sm sm:text-base rounded hover:bg-green-700 transition font-semibold"
                        >
                          Accept Application
                        </button>
                        <button
                          onClick={() => updateApplicationStatus(app._id, 'rejected', 'Thank you for your application. We have decided to move forward with another candidate.')}
                          className="flex-1 bg-red-600 text-white px-4 py-2 text-sm sm:text-base rounded hover:bg-red-700 transition font-semibold"
                        >
                          Reject
                        </button>
                      </>
                    )}

                    {app.status === 'accepted' && (
                      <>
                        <div className="flex-1 bg-green-900 text-green-200 px-4 py-2 text-sm sm:text-base rounded text-center">
                          ✓ Application Accepted
                        </div>
                        <button
                          onClick={() => navigate(`/tutors/${app.tutor._id}/review`)}
                          className="flex-1 bg-yellow-600 text-white px-4 py-2 text-sm sm:text-base rounded hover:bg-yellow-700 transition font-semibold"
                        >
                          ⭐ Write Review
                        </button>
                      </>
                    )}

                    {app.status === 'rejected' && (
                      <div className="flex-1 bg-red-900 text-red-200 px-4 py-2 text-sm sm:text-base rounded text-center">
                        Application Rejected
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ViewApplications;
