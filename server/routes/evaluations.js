const express = require('express');
const Evaluation = require('../models/Evaluation');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Get evaluations
router.get('/', protect, async (req, res) => {
  try {
    let filter = {};
    
    if (req.user.role === 'tutor') {
      filter.tutor = req.user._id;
    } else if (req.user.role === 'agency') {
      filter.agency = req.user._id;
    } else if (req.user.role === 'family') {
      filter.requestedBy = req.user._id;
    }

    const evaluations = await Evaluation.find(filter)
      .populate('tutor', 'profile tutorProfile')
      .populate('agency', 'profile agencyProfile')
      .sort('-createdAt');
    
    res.json(evaluations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Request evaluation (family only)
router.post('/request', protect, authorize('family'), async (req, res) => {
  try {
    const { tutorId, agencyId } = req.body;
    
    const evaluation = await Evaluation.create({
      tutor: tutorId,
      agency: agencyId,
      requestedBy: req.user._id,
      status: 'requested'
    });
    
    res.status(201).json(evaluation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Submit evaluation (agency only)
router.put('/:id', protect, authorize('agency'), async (req, res) => {
  try {
    const evaluation = await Evaluation.findById(req.params.id);
    
    if (!evaluation) {
      return res.status(404).json({ error: 'Evaluation not found' });
    }
    
    if (evaluation.agency.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'Not authorized' });
    }

    evaluation.evaluation = req.body.evaluation;
    evaluation.verificationChecks = req.body.verificationChecks;
    evaluation.status = 'completed';
    evaluation.completedAt = Date.now();
    
    await evaluation.save();
    
    res.json(evaluation);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get tutor's public evaluations
router.get('/tutor/:tutorId', async (req, res) => {
  try {
    const evaluations = await Evaluation.find({
      tutor: req.params.tutorId,
      status: 'completed'
    })
      .populate('agency', 'profile agencyProfile.companyName')
      .select('-requestedBy')
      .sort('-completedAt');
    
    res.json(evaluations);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
