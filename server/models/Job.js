const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  family: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  subjects: [{
    type: String,
    required: true
  }],
  grade: {
    type: String,
    required: true
  },
  schedule: {
    frequency: String,
    hoursPerWeek: Number,
    preferredDays: [String],
    preferredTime: String
  },
  location: {
    type: {
      type: String,
      enum: ['in-person', 'online', 'hybrid'],
      required: true
    },
    address: String,
    city: String,
    state: String
  },
  budget: {
    min: Number,
    max: Number,
    currency: { type: String, default: 'USD' }
  },
  requirements: {
    experience: String,
    education: String,
    certifications: [String],
    other: String
  },
  status: {
    type: String,
    enum: ['open', 'in-progress', 'filled', 'closed'],
    default: 'open'
  },
  applicationsCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: Date
});

module.exports = mongoose.model('Job', jobSchema);
