const express = require('express');
const Review = require('../models/Review');
const User = require('../models/User');
const Application = require('../models/Application');
const Job = require('../models/Job');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Get reviews for a tutor
router.get('/tutor/:tutorId', async (req, res) => {
  try {
    const { page = 1, limit = 10, sort = '-createdAt' } = req.query;
    
    const reviews = await Review.find({ 
      tutor: req.params.tutorId,
      isVisible: true 
    })
      .populate('family', 'profile.firstName profile.lastName profile.avatar')
      .populate('job', 'title')
      .sort(sort)
      .limit(limit * 1)
      .skip((page - 1) * limit);

    const total = await Review.countDocuments({ 
      tutor: req.params.tutorId,
      isVisible: true 
    });

    // Get rating statistics
    const stats = await Review.calculateAverageRating(req.params.tutorId);

    res.json({
      reviews,
      stats,
      totalPages: Math.ceil(total / limit),
      currentPage: page,
      total
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get reviews by a family
router.get('/my-reviews', protect, authorize('family'), async (req, res) => {
  try {
    const reviews = await Review.find({ family: req.user._id })
      .populate('tutor', 'profile tutorProfile.subjects tutorProfile.averageRating')
      .populate('job', 'title')
      .sort('-createdAt');

    res.json(reviews);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Check if family can review a tutor
router.get('/can-review/:tutorId', protect, authorize('family'), async (req, res) => {
  try {
    // Check if family has already reviewed this tutor
    const existingReview = await Review.findOne({
      family: req.user._id,
      tutor: req.params.tutorId
    });

    if (existingReview) {
      return res.json({ 
        canReview: false, 
        reason: 'You have already reviewed this tutor',
        existingReview 
      });
    }

    // Check if family has an accepted application with this tutor
    const jobs = await Job.find({ family: req.user._id });
    const jobIds = jobs.map(job => job._id);

    const acceptedApplication = await Application.findOne({
      job: { $in: jobIds },
      tutor: req.params.tutorId,
      status: 'accepted'
    });

    if (!acceptedApplication) {
      return res.json({ 
        canReview: false, 
        reason: 'You can only review tutors you have worked with' 
      });
    }

    res.json({ 
      canReview: true,
      application: acceptedApplication
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Create a review (family only)
router.post('/', protect, authorize('family'), async (req, res) => {
  try {
    const { tutorId, jobId, rating, comment, detailedRatings } = req.body;

    // Validate tutor exists and is a tutor
    const tutor = await User.findById(tutorId);
    if (!tutor || tutor.role !== 'tutor') {
      return res.status(404).json({ error: 'Tutor not found' });
    }

    // Validate job exists and belongs to family
    const job = await Job.findById(jobId);
    if (!job || job.family.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You can only review tutors for your own jobs' });
    }

    // Check if family has already reviewed this tutor
    const existingReview = await Review.findOne({
      family: req.user._id,
      tutor: tutorId
    });

    if (existingReview) {
      return res.status(400).json({ error: 'You have already reviewed this tutor' });
    }

    // Check if there's an accepted application
    const application = await Application.findOne({
      job: jobId,
      tutor: tutorId,
      status: 'accepted'
    });

    if (!application) {
      return res.status(400).json({ 
        error: 'You can only review tutors you have worked with (accepted applications)' 
      });
    }

    // Validate rating
    if (!rating || rating < 1 || rating > 5) {
      return res.status(400).json({ error: 'Rating must be between 1 and 5' });
    }

    // Validate comment
    if (!comment || comment.trim().length < 10) {
      return res.status(400).json({ error: 'Comment must be at least 10 characters' });
    }

    // Create review
    const review = await Review.create({
      tutor: tutorId,
      family: req.user._id,
      job: jobId,
      application: application._id,
      rating,
      comment: comment.trim(),
      detailedRatings: detailedRatings || {}
    });

    // Populate review
    await review.populate('family', 'profile.firstName profile.lastName profile.avatar');
    await review.populate('job', 'title');

    res.status(201).json(review);
  } catch (error) {
    console.error('Review creation error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Update a review (family only, own reviews)
router.put('/:id', protect, authorize('family'), async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    if (review.family.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You can only edit your own reviews' });
    }

    const { rating, comment, detailedRatings } = req.body;

    if (rating) {
      if (rating < 1 || rating > 5) {
        return res.status(400).json({ error: 'Rating must be between 1 and 5' });
      }
      review.rating = rating;
    }

    if (comment) {
      if (comment.trim().length < 10) {
        return res.status(400).json({ error: 'Comment must be at least 10 characters' });
      }
      review.comment = comment.trim();
    }

    if (detailedRatings) {
      review.detailedRatings = { ...review.detailedRatings, ...detailedRatings };
    }

    review.updatedAt = Date.now();
    await review.save();

    await review.populate('family', 'profile.firstName profile.lastName profile.avatar');
    await review.populate('job', 'title');

    res.json(review);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Delete a review (family only, own reviews)
router.delete('/:id', protect, authorize('family'), async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    if (review.family.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You can only delete your own reviews' });
    }

    await review.remove();

    res.json({ message: 'Review deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Add response to review (tutor only, for reviews about them)
router.post('/:id/response', protect, authorize('tutor'), async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    if (review.tutor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ error: 'You can only respond to reviews about you' });
    }

    const { text } = req.body;

    if (!text || text.trim().length < 10) {
      return res.status(400).json({ error: 'Response must be at least 10 characters' });
    }

    review.response = {
      text: text.trim(),
      createdAt: Date.now()
    };

    await review.save();

    await review.populate('family', 'profile.firstName profile.lastName profile.avatar');
    await review.populate('job', 'title');

    res.json(review);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mark review as helpful
router.post('/:id/helpful', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    // Check if user already voted
    if (review.votedBy.includes(req.user._id)) {
      return res.status(400).json({ error: 'You have already marked this review as helpful' });
    }

    review.votedBy.push(req.user._id);
    review.helpfulVotes += 1;
    await review.save();

    res.json({ helpfulVotes: review.helpfulVotes });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Flag review (for moderation)
router.post('/:id/flag', protect, async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({ error: 'Review not found' });
    }

    const { reason } = req.body;

    if (!reason || reason.trim().length < 10) {
      return res.status(400).json({ error: 'Please provide a reason for flagging (at least 10 characters)' });
    }

    review.isFlagged = true;
    review.flagReason = reason.trim();
    await review.save();

    res.json({ message: 'Review flagged for moderation' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
