const express = require('express');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Get my jobs (family only)
router.get('/my-jobs', protect, authorize('family'), async (req, res) => {
  try {
    const jobs = await Job.find({ family: req.user._id })
      .sort('-createdAt');
    
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all jobs
router.get('/', async (req, res) => {
  try {
    const { subjects, grade, location, status } = req.query;
    const filter = {};
    
    if (subjects) filter.subjects = { $in: subjects.split(',') };
    if (grade) filter.grade = grade;
    if (location) filter['location.city'] = new RegExp(location, 'i');
    if (status) filter.status = status;
    else filter.status = 'open';

    const jobs = await Job.find(filter)
      .populate('family', 'profile.firstName profile.lastName profile.location')
      .sort('-createdAt');
    
    res.json(jobs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single job
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('family', 'profile');
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    res.json(job);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create job (family only)
router.post('/', protect, authorize('family'), async (req, res) => {
  try {
    console.log('Creating job with data:', req.body);
    console.log('User:', req.user._id);
    
    const job = await Job.create({
      ...req.body,
      family: req.user._id
    });
    
    console.log('Job created successfully:', job._id);
    res.status(201).json(job);
  } catch (error) {
    console.error('Job creation error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update job
router.put('/:id', protect, authorize('family'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    if (job.family.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    const updatedJob = await Job.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    
    res.json(updatedJob);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete job
router.delete('/:id', protect, authorize('family'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) {
      return res.status(404).json({ error: 'Job not found' });
    }
    
    if (job.family.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }
    
    await job.deleteOne();
    res.json({ message: 'Job deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
