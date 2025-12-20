const mongoose = require('mongoose');

const collaborationSchema = new mongoose.Schema({
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    required: true
  },
  brand: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Brand',
    required: true
  },
  creator: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Creator',
    required: true
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'in-progress', 'completed', 'cancelled', 'disputed'],
    default: 'pending'
  },
  proposedBudget: {
    amount: {
      type: Number,
      required: true
    },
    currency: {
      type: String,
      default: 'USD'
    }
  },
  negotiatedBudget: {
    amount: Number,
    currency: {
      type: String,
      default: 'USD'
    }
  },
  finalBudget: {
    amount: Number,
    currency: {
      type: String,
      default: 'USD'
    }
  },
  proposal: {
    message: String,
    expectedDeliverables: [String],
    timeline: String,
    attachments: [String]
  },
  contract: {
    terms: String,
    signedByCreator: {
      type: Boolean,
      default: false
    },
    signedByBrand: {
      type: Boolean,
      default: false
    },
    signedDate: Date,
    contractUrl: String
  },
  deliverables: [{
    title: String,
    description: String,
    contentUrl: String,
    submittedDate: Date,
    status: {
      type: String,
      enum: ['pending', 'submitted', 'approved', 'revision-requested', 'rejected'],
      default: 'pending'
    },
    feedback: String,
    metrics: {
      views: Number,
      likes: Number,
      comments: Number,
      shares: Number,
      reach: Number,
      engagement: Number
    }
  }],
  payment: {
    status: {
      type: String,
      enum: ['pending', 'processing', 'completed', 'failed', 'refunded'],
      default: 'pending'
    },
    method: String,
    transactionId: String,
    paidDate: Date,
    stripePaymentIntentId: String
  },
  messages: [{
    sender: {
      type: mongoose.Schema.Types.ObjectId,
      refPath: 'messages.senderModel'
    },
    senderModel: {
      type: String,
      enum: ['Brand', 'Creator']
    },
    message: String,
    attachments: [String],
    timestamp: {
      type: Date,
      default: Date.now
    },
    read: {
      type: Boolean,
      default: false
    }
  }],
  timeline: {
    appliedDate: {
      type: Date,
      default: Date.now
    },
    acceptedDate: Date,
    startDate: Date,
    completionDate: Date,
    expectedCompletionDate: Date
  },
  ratings: {
    brandRating: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      review: String,
      date: Date
    },
    creatorRating: {
      rating: {
        type: Number,
        min: 1,
        max: 5
      },
      review: String,
      date: Date
    }
  },
  notes: {
    brandNotes: String,
    creatorNotes: String
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

// Indexes
collaborationSchema.index({ campaign: 1, creator: 1 }, { unique: true });
collaborationSchema.index({ brand: 1, status: 1 });
collaborationSchema.index({ creator: 1, status: 1 });

module.exports = mongoose.model('Collaboration', collaborationSchema);

