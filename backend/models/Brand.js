const mongoose = require('mongoose');

const brandSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  brandName: {
    type: String,
    required: [true, 'Please provide brand name'],
    trim: true
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot be more than 1000 characters']
  },
  category: {
    type: [String],
    enum: ['fashion', 'tech', 'fitness', 'beauty', 'gaming', 'food', 'travel', 'lifestyle', 'education', 'entertainment'],
    required: true
  },
  website: {
    type: String,
    match: [
      /https?:\/\/(www\.)?[-a-zA-Z0-9@:%._\+~#=]{1,256}\.[a-zA-Z0-9()]{1,6}\b([-a-zA-Z0-9()@:%_\+.~#?&//=]*)/,
      'Please provide a valid URL'
    ]
  },
  logo: {
    type: String,
    default: 'https://via.placeholder.com/150'
  },
  companySize: {
    type: String,
    enum: ['1-10', '11-50', '51-200', '201-500', '500+']
  },
  industry: String,
  location: {
    address: String,
    city: String,
    state: String,
    country: String,
    zipCode: String
  },
  contactInfo: {
    phone: String,
    email: String,
    contactPerson: String,
    designation: String
  },
  socialMedia: {
    instagram: String,
    facebook: String,
    twitter: String,
    linkedin: String,
    youtube: String
  },
  budget: {
    min: Number,
    max: Number,
    currency: {
      type: String,
      default: 'USD'
    }
  },
  preferredPlatforms: [{
    type: String,
    enum: ['instagram', 'youtube', 'tiktok', 'twitter', 'facebook', 'linkedin']
  }],
  preferredCategories: [{
    type: String,
    enum: ['fashion', 'tech', 'fitness', 'beauty', 'gaming', 'food', 'travel', 'lifestyle', 'education', 'entertainment']
  }],
  targetAudience: {
    ageRange: [String],
    gender: [String],
    location: [String],
    interests: [String]
  },
  verified: {
    type: Boolean,
    default: false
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
  totalCampaigns: {
    type: Number,
    default: 0
  },
  activeCampaigns: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Index for search
brandSchema.index({ brandName: 'text', description: 'text' });

module.exports = mongoose.model('Brand', brandSchema);

