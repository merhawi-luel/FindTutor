import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import axios from 'axios';

const ShareJob = () => {
  const { id } = useParams();
  const [job, setJob] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    fetchJob();
  }, [id]);

  const fetchJob = async () => {
    try {
      const { data } = await axios.get(`/api/jobs/${id}`);
      setJob(data);
    } catch (err) {
      console.error('Failed to load job');
    } finally {
      setLoading(false);
    }
  };

  const jobUrl = `${window.location.origin}/jobs/${id}`;

  const generateJobText = (platform) => {
    if (!job) return '';

    const baseText = `🎓 Tutoring Opportunity Available!

📚 Position: ${job.title}
📖 Subjects: ${job.subjects.join(', ')}
🎯 Grade Level: ${job.grade}
💰 Rate: $${job.budget.min} - $${job.budget.max}/hour
📍 Location: ${job.location.type}
⏰ Schedule: ${job.schedule.frequency || 'Flexible'}

${job.description.substring(0, 150)}${job.description.length > 150 ? '...' : ''}

Apply now: ${jobUrl}

#Tutoring #Education #TutoringJobs #Teacher #OnlineTutoring`;

    switch (platform) {
      case 'twitter':
        return `🎓 Tutoring Opportunity!

${job.title}
📚 ${job.subjects.join(', ')}
💰 $${job.budget.min}-$${job.budget.max}/hr

Apply: ${jobUrl}

#Tutoring #Education`;

      case 'linkedin':
        return `🎓 Tutoring Opportunity Available

I'm looking for a qualified tutor for the following position:

Position: ${job.title}
Subjects: ${job.subjects.join(', ')}
Grade Level: ${job.grade}
Rate: $${job.budget.min} - $${job.budget.max}/hour
Location: ${job.location.type}
Schedule: ${job.schedule.frequency || 'Flexible'}

Description:
${job.description}

Requirements:
${job.requirements.experience ? `• Experience: ${job.requirements.experience}` : ''}
${job.requirements.education ? `• Education: ${job.requirements.education}` : ''}
${job.requirements.certifications.length > 0 ? `• Certifications: ${job.requirements.certifications.join(', ')}` : ''}

Interested candidates can apply here: ${jobUrl}

#Tutoring #Education #TutoringJobs #Teaching`;

      case 'facebook':
        return baseText;

      case 'telegram':
        return `🎓 *Tutoring Opportunity Available*

📚 *Position:* ${job.title}
📖 *Subjects:* ${job.subjects.join(', ')}
🎯 *Grade Level:* ${job.grade}
💰 *Rate:* $${job.budget.min} - $${job.budget.max}/hour
📍 *Location:* ${job.location.type}
⏰ *Schedule:* ${job.schedule.frequency || 'Flexible'}

${job.description}

*Apply now:* ${jobUrl}`;

      case 'whatsapp':
        return `🎓 *Tutoring Opportunity Available*

📚 Position: ${job.title}
📖 Subjects: ${job.subjects.join(', ')}
🎯 Grade Level: ${job.grade}
💰 Rate: $${job.budget.min} - $${job.budget.max}/hour
📍 Location: ${job.location.type}

${job.description.substring(0, 200)}${job.description.length > 200 ? '...' : ''}

Apply here: ${jobUrl}`;

      default:
        return baseText;
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const shareToTwitter = () => {
    const text = generateJobText('twitter');
    window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
  };

  const shareToLinkedIn = () => {
    window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(jobUrl)}`, '_blank');
  };

  const shareToFacebook = () => {
    window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(jobUrl)}`, '_blank');
  };

  const shareToTelegram = () => {
    const text = generateJobText('telegram');
    window.open(`https://t.me/share/url?url=${encodeURIComponent(jobUrl)}&text=${encodeURIComponent(text)}`, '_blank');
  };

  const shareToWhatsApp = () => {
    const text = generateJobText('whatsapp');
    window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, '_blank');
  };

  if (loading) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <p className="text-white">Loading...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-8">
        <p className="text-white">Job not found</p>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/jobs/my-jobs" className="text-gray-400 hover:text-white mb-4 inline-block">
        ← Back to My Jobs
      </Link>

      <h1 className="text-3xl font-bold mb-6 text-white">Share Job Posting</h1>

      {/* Job Preview */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
        <h2 className="text-2xl font-semibold text-white mb-4">{job.title}</h2>
        <div className="grid md:grid-cols-2 gap-4 text-gray-300">
          <div>
            <p className="mb-2"><strong className="text-white">Subjects:</strong> {job.subjects.join(', ')}</p>
            <p className="mb-2"><strong className="text-white">Grade:</strong> {job.grade}</p>
            <p className="mb-2"><strong className="text-white">Rate:</strong> ${job.budget.min} - ${job.budget.max}/hour</p>
          </div>
          <div>
            <p className="mb-2"><strong className="text-white">Location:</strong> {job.location.type}</p>
            <p className="mb-2"><strong className="text-white">Schedule:</strong> {job.schedule.frequency || 'Flexible'}</p>
          </div>
        </div>
      </div>

      {/* Share Link */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
        <h3 className="text-xl font-semibold text-white mb-4">Public Job Link</h3>
        <div className="flex gap-2">
          <input
            type="text"
            value={jobUrl}
            readOnly
            className="flex-1 px-3 py-2 bg-gray-800 border border-gray-700 rounded-lg text-white"
          />
          <button
            onClick={() => copyToClipboard(jobUrl)}
            className="bg-white text-black px-6 py-2 rounded-lg hover:bg-gray-200 transition font-semibold"
          >
            {copied ? '✓ Copied!' : 'Copy Link'}
          </button>
        </div>
        <p className="text-gray-400 text-sm mt-2">
          Share this link with potential tutors or post it on job boards
        </p>
      </div>

      {/* Social Media Sharing */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6 mb-6">
        <h3 className="text-xl font-semibold text-white mb-4">Share on Social Media</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
          <button
            onClick={shareToTwitter}
            className="bg-blue-500 text-white px-4 py-3 rounded-lg hover:bg-blue-600 transition font-semibold flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M23.953 4.57a10 10 0 01-2.825.775 4.958 4.958 0 002.163-2.723c-.951.555-2.005.959-3.127 1.184a4.92 4.92 0 00-8.384 4.482C7.69 8.095 4.067 6.13 1.64 3.162a4.822 4.822 0 00-.666 2.475c0 1.71.87 3.213 2.188 4.096a4.904 4.904 0 01-2.228-.616v.06a4.923 4.923 0 003.946 4.827 4.996 4.996 0 01-2.212.085 4.936 4.936 0 004.604 3.417 9.867 9.867 0 01-6.102 2.105c-.39 0-.779-.023-1.17-.067a13.995 13.995 0 007.557 2.209c9.053 0 13.998-7.496 13.998-13.985 0-.21 0-.42-.015-.63A9.935 9.935 0 0024 4.59z"/>
            </svg>
            Twitter
          </button>

          <button
            onClick={shareToLinkedIn}
            className="bg-blue-700 text-white px-4 py-3 rounded-lg hover:bg-blue-800 transition font-semibold flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
            LinkedIn
          </button>

          <button
            onClick={shareToFacebook}
            className="bg-blue-600 text-white px-4 py-3 rounded-lg hover:bg-blue-700 transition font-semibold flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
            </svg>
            Facebook
          </button>

          <button
            onClick={shareToTelegram}
            className="bg-blue-400 text-white px-4 py-3 rounded-lg hover:bg-blue-500 transition font-semibold flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/>
            </svg>
            Telegram
          </button>

          <button
            onClick={shareToWhatsApp}
            className="bg-green-500 text-white px-4 py-3 rounded-lg hover:bg-green-600 transition font-semibold flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413Z"/>
            </svg>
            WhatsApp
          </button>

          <button
            onClick={() => copyToClipboard(generateJobText('general'))}
            className="bg-gray-700 text-white px-4 py-3 rounded-lg hover:bg-gray-600 transition font-semibold flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
            </svg>
            Copy Text
          </button>
        </div>
      </div>

      {/* Preview Text for Each Platform */}
      <div className="bg-gray-900 border border-gray-800 rounded-lg p-6">
        <h3 className="text-xl font-semibold text-white mb-4">Preview Post Text</h3>
        <div className="space-y-4">
          {['twitter', 'linkedin', 'facebook', 'telegram', 'whatsapp'].map(platform => (
            <div key={platform} className="bg-gray-800 rounded-lg p-4">
              <div className="flex justify-between items-center mb-2">
                <h4 className="text-white font-semibold capitalize">{platform}</h4>
                <button
                  onClick={() => copyToClipboard(generateJobText(platform))}
                  className="text-gray-400 hover:text-white text-sm"
                >
                  Copy
                </button>
              </div>
              <pre className="text-gray-300 text-sm whitespace-pre-wrap font-sans">
                {generateJobText(platform)}
              </pre>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ShareJob;
