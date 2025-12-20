const mongoose = require('mongoose');

const creatorSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  displayName: {
    type: String,
    required: true,
    trim: true
  },
  bio: {
    type: String,
    maxlength: [500, 'Bio cannot be more than 500 characters']
  },
  category: {
    type: [String],
    enum: ['fashion', 'tech', 'fitness', 'beauty', 'gaming', 'food', 'travel', 'lifestyle', 'education', 'entertainment'],
    required: true
  },
  platforms: [{
    name: {
      type: String,
      enum: ['instagram', 'youtube', 'tiktok', 'twitter', 'facebook', 'linkedin'],
      required: true
    },
    username: {
      type: String,
      required: true
    },
    followers: {
      type: Number,
      default: 0
    },
    engagementRate: {
      type: Number,
      default: 0,
      min: 0,
      max: 100
    },
    profileUrl: String
  }],
  portfolio: [{
    title: String,
    description: String,
    imageUrl: String,
    videoUrl: String,
    brandName: String,
    campaignDate: Date,
    metrics: {
      views: Number,
      likes: Number,
      comments: Number,
      shares: Number
    }
  }],
  pricing: {
    instagramPost: Number,
    instagramStory: Number,
    youtubeVideo: Number,
    tiktokVideo: Number,
    customQuote: String
  },
  location: {
    city: String,
    state: String,
    country: String
  },
  languages: [String],
  audienceDemographics: {
    ageRange: {
      '13-17': Number,
      '18-24': Number,
      '25-34': Number,
      '35-44': Number,
      '45-54': Number,
      '55+': Number
    },
    gender: {
      male: Number,
      female: Number,
      other: Number
    },
    topCountries: [{
      country: String,
      percentage: Number
    }]
  },
  rating: {
    type: Number,
    min: 0,
    max: 5,
    default: 0
  },
  reviewCount: {
    type: Number,
    default: 0
  },
  totalCollaborations: {
    type: Number,
    default: 0
  },
  isAvailable: {
    type: Boolean,
    default: true
  },
  verified: {
    type: Boolean,
    default: false
  },
  // Social Media Visibility Settings
  reachVisibility: {
    showToAllBrands: {
      type: Boolean,
      default: true
    },
    allowBrandMessaging: {
      type: Boolean,
      default: true
    }
  },
  // Budget Proposals from Brands
  budgetProposals: [{
    brand: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Brand'
    },
    amount: Number,
    currency: {
      type: String,
      default: 'USD'
    },
    campaignType: String,
    message: String,
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected', 'negotiating'],
      default: 'pending'
    },
    createdAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true,
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Calculate total followers across all platforms
creatorSchema.virtual('totalFollowers').get(function() {
  return this.platforms.reduce((total, platform) => total + platform.followers, 0);
});

// Note: Removed indexes to avoid parallel array indexing issues
// MongoDB will use natural indexes for queries

module.exports = mongoose.model('Creator', creatorSchema);

