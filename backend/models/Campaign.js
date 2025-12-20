const mongoose = require('mongoose');

const campaignSchema = new mongoose.Schema({
  brand: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Brand',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide campaign title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please provide campaign description'],
    maxlength: [2000, 'Description cannot be more than 2000 characters']
  },
  category: {
    type: String,
    enum: ['fashion', 'tech', 'fitness', 'beauty', 'gaming', 'food', 'travel', 'lifestyle', 'education', 'entertainment'],
    required: true
  },
  platforms: [{
    type: String,
    enum: ['instagram', 'youtube', 'tiktok', 'twitter', 'facebook', 'linkedin'],
    required: true
  }],
  contentType: [{
    type: String,
    enum: ['post', 'story', 'reel', 'video', 'article', 'review', 'unboxing', 'tutorial', 'livestream']
  }],
  budget: {
    min: {
      type: Number,
      required: true
    },
    max: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'USD'
    }
  },
  timeline: {
    startDate: {
      type: Date,
      required: true
    },
    endDate: {
      type: Date,
      required: true
    },
    applicationDeadline: {
      type: Date,
      required: true
    }
  },
  requirements: {
    minFollowers: {
      type: Number,
      default: 0
    },
    minEngagementRate: {
      type: Number,
      default: 0
    },
    locations: [String],
    ageRange: {
      min: Number,
      max: Number
    },
    languages: [String],
    otherRequirements: [String]
  },
  deliverables: [{
    type: String,
    description: String,
    quantity: Number,
    deadline: Date
  }],
  status: {
    type: String,
    enum: ['draft', 'active', 'in-progress', 'completed', 'cancelled', 'closed'],
    default: 'draft'
  },
  targetCreators: {
    type: Number,
    default: 1
  },
  applicationsReceived: {
    type: Number,
    default: 0
  },
  acceptedCreators: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Creator'
  }],
  rejectedCreators: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Creator'
  }],
  tags: [String],
  isPublic: {
    type: Boolean,
    default: true
  },
  visibility: {
    type: String,
    enum: ['public', 'private', 'invited-only'],
    default: 'public'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Validate that end date is after start date
campaignSchema.pre('save', function(next) {
  if (this.timeline.endDate <= this.timeline.startDate) {
    next(new Error('End date must be after start date'));
  }
  if (this.budget.max < this.budget.min) {
    next(new Error('Maximum budget must be greater than minimum budget'));
  }
  next();
});

// Index for search and filtering
campaignSchema.index({ title: 'text', description: 'text' });
campaignSchema.index({ category: 1, status: 1 });
campaignSchema.index({ 'timeline.applicationDeadline': 1 });

module.exports = mongoose.model('Campaign', campaignSchema);

