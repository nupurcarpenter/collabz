const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema({
  collaboration: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Collaboration',
    required: true
  },
  reviewer: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'reviewerModel',
    required: true
  },
  reviewerModel: {
    type: String,
    enum: ['Brand', 'Creator'],
    required: true
  },
  reviewee: {
    type: mongoose.Schema.Types.ObjectId,
    refPath: 'revieweeModel',
    required: true
  },
  revieweeModel: {
    type: String,
    enum: ['Brand', 'Creator'],
    required: true
  },
  rating: {
    type: Number,
    min: 1,
    max: 5,
    required: true
  },
  categories: {
    communication: {
      type: Number,
      min: 1,
      max: 5
    },
    professionalism: {
      type: Number,
      min: 1,
      max: 5
    },
    quality: {
      type: Number,
      min: 1,
      max: 5
    },
    timeliness: {
      type: Number,
      min: 1,
      max: 5
    },
    value: {
      type: Number,
      min: 1,
      max: 5
    }
  },
  review: {
    type: String,
    required: true,
    maxlength: [1000, 'Review cannot be more than 1000 characters']
  },
  pros: [String],
  cons: [String],
  wouldWorkAgain: {
    type: Boolean,
    default: true
  },
  isVerified: {
    type: Boolean,
    default: true
  },
  helpful: {
    type: Number,
    default: 0
  },
  reported: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Only one review per collaboration per user
reviewSchema.index({ collaboration: 1, reviewer: 1 }, { unique: true });

// Update creator/brand rating after review is saved
reviewSchema.post('save', async function() {
  const Review = this.constructor;
  
  // Calculate average rating for the reviewee
  const stats = await Review.aggregate([
    {
      $match: { reviewee: this.reviewee }
    },
    {
      $group: {
        _id: '$reviewee',
        averageRating: { $avg: '$rating' },
        reviewCount: { $sum: 1 }
      }
    }
  ]);
  
  if (stats.length > 0) {
    const Model = mongoose.model(this.revieweeModel);
    await Model.findByIdAndUpdate(this.reviewee, {
      rating: Math.round(stats[0].averageRating * 10) / 10,
      reviewCount: stats[0].reviewCount
    });
  }
});

module.exports = mongoose.model('Review', reviewSchema);

