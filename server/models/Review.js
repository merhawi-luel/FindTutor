const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  tutor: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  family: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  application: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application'
  },
  rating: {
    type: Number,
    required: true,
    min: 1,
    max: 5
  },
  comment: {
    type: String,
    required: true,
    minlength: 10,
    maxlength: 1000
  },
  // Detailed ratings (optional)
  detailedRatings: {
    communication: { type: Number, min: 1, max: 5 },
    punctuality: { type: Number, min: 1, max: 5 },
    knowledge: { type: Number, min: 1, max: 5 },
    professionalism: { type: Number, min: 1, max: 5 },
    effectiveness: { type: Number, min: 1, max: 5 }
  },
  // Response from tutor (optional)
  response: {
    text: String,
    createdAt: Date
  },
  // Helpful votes
  helpfulVotes: {
    type: Number,
    default: 0
  },
  votedBy: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  // Moderation
  isVisible: {
    type: Boolean,
    default: true
  },
  isFlagged: {
    type: Boolean,
    default: false
  },
  flagReason: String,
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: Date
});

// Indexes
reviewSchema.index({ tutor: 1, createdAt: -1 });
reviewSchema.index({ family: 1, tutor: 1 }, { unique: true }); // One review per family-tutor pair
reviewSchema.index({ job: 1 });

// Calculate average rating for a tutor
reviewSchema.statics.calculateAverageRating = async function(tutorId) {
  const result = await this.aggregate([
    { $match: { tutor: mongoose.Types.ObjectId(tutorId), isVisible: true } },
    {
      $group: {
        _id: '$tutor',
        averageRating: { $avg: '$rating' },
        totalReviews: { $sum: 1 },
        averageCommunication: { $avg: '$detailedRatings.communication' },
        averagePunctuality: { $avg: '$detailedRatings.punctuality' },
        averageKnowledge: { $avg: '$detailedRatings.knowledge' },
        averageProfessionalism: { $avg: '$detailedRatings.professionalism' },
        averageEffectiveness: { $avg: '$detailedRatings.effectiveness' }
      }
    }
  ]);

  if (result.length > 0) {
    return {
      averageRating: Math.round(result[0].averageRating * 10) / 10,
      totalReviews: result[0].totalReviews,
      detailedAverages: {
        communication: result[0].averageCommunication ? Math.round(result[0].averageCommunication * 10) / 10 : null,
        punctuality: result[0].averagePunctuality ? Math.round(result[0].averagePunctuality * 10) / 10 : null,
        knowledge: result[0].averageKnowledge ? Math.round(result[0].averageKnowledge * 10) / 10 : null,
        professionalism: result[0].averageProfessionalism ? Math.round(result[0].averageProfessionalism * 10) / 10 : null,
        effectiveness: result[0].averageEffectiveness ? Math.round(result[0].averageEffectiveness * 10) / 10 : null
      }
    };
  }

  return {
    averageRating: 0,
    totalReviews: 0,
    detailedAverages: {}
  };
};

// Update tutor's rating after review is saved
reviewSchema.post('save', async function() {
  const User = mongoose.model('User');
  const stats = await this.constructor.calculateAverageRating(this.tutor);
  
  await User.findByIdAndUpdate(this.tutor, {
    'tutorProfile.averageRating': stats.averageRating,
    'tutorProfile.totalReviews': stats.totalReviews
  });
});

// Update tutor's rating after review is deleted
reviewSchema.post('remove', async function() {
  const User = mongoose.model('User');
  const stats = await this.constructor.calculateAverageRating(this.tutor);
  
  await User.findByIdAndUpdate(this.tutor, {
    'tutorProfile.averageRating': stats.averageRating,
    'tutorProfile.totalReviews': stats.totalReviews
  });
});

module.exports = mongoose.model('Review', reviewSchema);
