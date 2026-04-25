const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true,
    minlength: 6
  },
  role: {
    type: String,
    enum: ['tutor', 'family', 'agency'],
    required: true
  },
  profile: {
    firstName: { type: String, required: true },
    lastName: { type: String, required: true },
    phone: String,
    telegram: String,
    avatar: String,
    bio: String,
    location: {
      city: String,
      state: String,
      country: String
    }
  },
  // Tutor-specific fields
  tutorProfile: {
    education: [{
      institution: String,
      degree: String,
      field: String,
      graduationYear: Number
    }],
    experience: [{
      title: String,
      organization: String,
      startDate: Date,
      endDate: Date,
      description: String,
      current: Boolean
    }],
    subjects: [String],
    grades: [String],
    hourlyRate: Number,
    availability: String,
    certifications: [{
      name: String,
      issuer: String,
      date: Date,
      fileUrl: String
    }],
    achievements: [{
      title: String,
      description: String,
      date: Date,
      fileUrl: String
    }],
    resume: String,
    verified: { type: Boolean, default: false },
    // Rating fields
    averageRating: { type: Number, default: 0 },
    totalReviews: { type: Number, default: 0 }
  },
  // Agency-specific fields
  agencyProfile: {
    companyName: String,
    licenseNumber: String,
    yearsInBusiness: Number,
    specializations: [String],
    verified: { type: Boolean, default: false }
  },
  isActive: {
    type: Boolean,
    default: true
  },
  emailVerified: {
    type: Boolean,
    default: false
  },
  emailVerificationToken: String,
  emailVerificationExpires: Date,
  emailVerificationAttempts: { type: Number, default: 0 },
  emailVerificationLastAttempt: Date,
  emailVerificationRequestCount: { type: Number, default: 0 },
  emailVerificationLastRequest: Date,
  passwordResetToken: String,
  passwordResetExpires: Date,
  passwordResetAttempts: { type: Number, default: 0 },
  passwordResetLastAttempt: Date,
  passwordResetRequestCount: { type: Number, default: 0 },
  passwordResetLastRequest: Date,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

module.exports = mongoose.model('User', userSchema);
