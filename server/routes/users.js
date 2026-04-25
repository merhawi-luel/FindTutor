const express = require('express');
const multer = require('multer');
const path = require('path');
const User = require('../models/User');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    cb(null, `${Date.now()}-${file.originalname}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype && extname) {
      return cb(null, true);
    }
    cb(new Error('Invalid file type'));
  }
});

// Get current user profile
router.get('/me', protect, async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update profile
router.put('/profile', protect, async (req, res) => {
  try {
    const updates = {};
    
    if (req.body.profile) updates.profile = { ...req.user.profile, ...req.body.profile };
    if (req.user.role === 'tutor' && req.body.tutorProfile) {
      updates.tutorProfile = { ...req.user.tutorProfile, ...req.body.tutorProfile };
    }
    if (req.user.role === 'agency' && req.body.agencyProfile) {
      updates.agencyProfile = { ...req.user.agencyProfile, ...req.body.agencyProfile };
    }

    const user = await User.findByIdAndUpdate(
      req.user._id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');
    
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Upload resume/documents
router.post('/upload', protect, upload.single('file'), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const fileUrl = `/uploads/${req.file.filename}`;
    res.json({ fileUrl, filename: req.file.originalname });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tutor profiles
router.get('/tutors', async (req, res) => {
  try {
    const { subjects, grade, minRate, maxRate } = req.query;
    const filter = { role: 'tutor', isActive: true };
    
    if (subjects) filter['tutorProfile.subjects'] = { $in: subjects.split(',') };
    if (grade) filter['tutorProfile.grades'] = grade;
    if (minRate || maxRate) {
      filter['tutorProfile.hourlyRate'] = {};
      if (minRate) filter['tutorProfile.hourlyRate'].$gte = Number(minRate);
      if (maxRate) filter['tutorProfile.hourlyRate'].$lte = Number(maxRate);
    }

    const tutors = await User.find(filter)
      .select('-password')
      .sort('-createdAt');
    
    res.json(tutors);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get single tutor profile
router.get('/tutors/:id', async (req, res) => {
  try {
    const tutor = await User.findOne({
      _id: req.params.id,
      role: 'tutor'
    }).select('-password');
    
    if (!tutor) {
      return res.status(404).json({ error: 'Tutor not found' });
    }
    
    res.json(tutor);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get agencies
router.get('/agencies', async (req, res) => {
  try {
    const agencies = await User.find({
      role: 'agency',
      isActive: true
    }).select('-password');
    
    res.json(agencies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
