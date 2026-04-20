const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Job title is required'],
    trim: true,
    maxlength: [100, 'Title cannot exceed 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Job description is required'],
    maxlength: [2000, 'Description cannot exceed 2000 characters']
  },
  category: {
    type: String,
    required: [true, 'Category is required'],
    enum: [
      'web-development',
      'mobile-development',
      'ui-ux-design',
      'content-writing',
      'digital-marketing',
      'data-entry',
      'graphic-design',
      'video-editing',
      'translation',
      'other'
    ]
  },
  skills: [{
    type: String,
    required: true
  }],
  budget: {
    type: {
      type: String,
      enum: ['fixed', 'hourly'],
      required: true
    },
    min: {
      type: Number,
      required: true,
      min: [1, 'Budget must be at least $1']
    },
    max: {
      type: Number,
      required: true,
      min: [1, 'Budget must be at least $1']
    },
    currency: {
      type: String,
      enum: ['USD', 'INR'],
      default: 'USD'
    }
  },
  duration: {
    type: String,
    enum: ['less-than-1-month', '1-3-months', '3-6-months', 'more-than-6-months'],
    required: true
  },
  experience: {
    type: String,
    enum: ['entry', 'intermediate', 'expert'],
    default: 'intermediate'
  },
  client: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  status: {
    type: String,
    enum: ['open', 'in-progress', 'completed', 'cancelled'],
    default: 'open'
  },
  bids: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Bid'
  }],
  hiredFreelancer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  attachments: [{
    filename: String,
    url: String,
    size: Number
  }],
  location: {
    type: String,
    enum: ['remote', 'onsite', 'hybrid'],
    default: 'remote'
  },
  deadline: {
    type: Date
  },
  views: {
    type: Number,
    default: 0
  },
  bidCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for search functionality
jobSchema.index({ title: 'text', description: 'text', skills: 'text' });
jobSchema.index({ category: 1, status: 1 });
jobSchema.index({ budget: 1 });

// Method to update bid count
jobSchema.methods.updateBidCount = function() {
  this.bidCount = this.bids.length;
  return this.save();
};

module.exports = mongoose.model('Job', jobSchema);
