const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  tutor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  coverLetter: {
    type: String,
    required: true
  },
  proposedRate: Number,
  availability: String,
  status: {
    type: String,
    enum: ['pending', 'reviewed', 'shortlisted', 'accepted', 'rejected'],
    default: 'pending'
  },
  notes: String,
  contactRequested: {
    type: Boolean,
    default: false
  },
  contactRequestedAt: Date,
  contactShared: {
    type: Boolean,
    default: false
  },
  contactSharedAt: Date,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: Date
});

applicationSchema.index({ job: 1, tutor: 1 }, { unique: true });

module.exports = mongoose.model('Application', applicationSchema);
