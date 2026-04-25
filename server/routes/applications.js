const express = require('express');
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Get applications for a specific job (family only)
router.get('/job/:jobId', protect, authorize('family'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    if (job.family.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    const applications = await Application.find({ job: req.params.jobId })
      .populate('tutor', 'email profile tutorProfile')
      .sort('-createdAt');
    
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Request contact information
router.post('/:id/request-contact', protect, authorize('family'), async (req, res) => {
  try {
    const application = await Application.findById(req.params.id).populate('job');
    
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    
    if (application.job.family.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    application.contactRequested = true;
    application.contactRequestedAt = Date.now();
    await application.save();
    
    // TODO: Send notification to tutor
    
    res.json({ message: 'Contact request sent', application });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get applications (filtered by user role)
router.get('/', protect, async (req, res) => {
  try {
    let filter = {};
    
    if (req.user.role === 'tutor') {
      filter.tutor = req.user._id;
    } else if (req.user.role === 'family') {
      const jobs = await Job.find({ family: req.user._id }).select('_id');
      filter.job = { $in: jobs.map(j => j._id) };
    }

    const applications = await Application.find(filter)
      .populate('job', 'title subjects grade')
      .populate('tutor', 'profile tutorProfile.subjects tutorProfile.hourlyRate')
      .sort('-createdAt');
    
    res.json(applications);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create application (tutor only)
router.post('/', protect, authorize('tutor'), async (req, res) => {
  try {
    const { jobId, coverLetter, proposedRate, availability } = req.body;
    
    const job = await Job.findById(jobId);
    if (!job || job.status !== 'open') {
      return res.status(400).json({ error: 'Job not available' });
    }

    const existingApplication = await Application.findOne({
      job: jobId,
      tutor: req.user._id
    });
    
    if (existingApplication) {
      return res.status(400).json({ error: 'Already applied to this job' });
    }

    const application = await Application.create({
      job: jobId,
      tutor: req.user._id,
      coverLetter,
      proposedRate,
      availability
    });

    await Job.findByIdAndUpdate(jobId, { $inc: { applicationsCount: 1 } });

    res.status(201).json(application);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update application status (family only)
router.patch('/:id/status', protect, authorize('family'), async (req, res) => {
  try {
    const { status, notes } = req.body;
    
    const application = await Application.findById(req.params.id).populate('job');
    
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    
    if (application.job.family.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    application.status = status;
    if (notes) application.notes = notes;
    application.updatedAt = Date.now();
    
    await application.save();
    
    res.json(application);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Share contact information (tutor only)
router.post('/:id/share-contact', protect, authorize('tutor'), async (req, res) => {
  try {
    const application = await Application.findById(req.params.id);
    
    if (!application) {
      return res.status(404).json({ error: 'Application not found' });
    }
    
    if (application.tutor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    application.contactShared = true;
    application.contactSharedAt = Date.now();
    await application.save();
    
    res.json({ message: 'Contact information shared', application });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
