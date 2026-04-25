const mongoose = require('mongoose');

const evaluationSchema = new mongoose.Schema({
  tutor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  agency: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  requestedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['requested', 'in-progress', 'completed'],
    default: 'requested'
  },
  evaluation: {
    overallRating: {
      type: Number,
      min: 1,
      max: 5
    },
    qualifications: {
      rating: Number,
      comments: String
    },
    experience: {
      rating: Number,
      comments: String
    },
    communication: {
      rating: Number,
      comments: String
    },
    reliability: {
      rating: Number,
      comments: String
    },
    recommendation: {
      type: String,
      enum: ['highly-recommended', 'recommended', 'recommended-with-reservations', 'not-recommended']
    },
    summary: String,
    strengths: [String],
    areasForImprovement: [String]
  },
  verificationChecks: {
    backgroundCheck: Boolean,
    educationVerified: Boolean,
    referencesChecked: Boolean,
    certificationsVerified: Boolean
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  completedAt: Date
});

module.exports = mongoose.model('Evaluation', evaluationSchema);
