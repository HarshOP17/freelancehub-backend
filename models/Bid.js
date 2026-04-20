const mongoose = require('mongoose');

const bidSchema = new mongoose.Schema({
  job: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Job',
    required: true
  },
  freelancer: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  amount: {
    type: Number,
    required: [true, 'Bid amount is required'],
    min: [1, 'Bid amount must be at least $1']
  },
  timeline: {
    type: Number,
    required: [true, 'Timeline is required'],
    min: [1, 'Timeline must be at least 1 day']
  },
  proposal: {
    type: String,
    required: [true, 'Proposal is required'],
    maxlength: [1000, 'Proposal cannot exceed 1000 characters']
  },
  milestones: [{
    title: { type: String, required: true },
    description: { type: String, required: true },
    amount: { type: Number, required: true },
    deadline: { type: Date, required: true }
  }],
  attachments: [{
    filename: String,
    url: String,
    size: Number
  }],
  status: {
    type: String,
    enum: ['pending', 'accepted', 'rejected', 'withdrawn'],
    default: 'pending'
  },
  isHighlighted: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

// Ensure one bid per freelancer per job
bidSchema.index({ job: 1, freelancer: 1 }, { unique: true });

// Method to accept bid
bidSchema.methods.accept = function() {
  this.status = 'accepted';
  return this.save();
};

// Method to reject bid
bidSchema.methods.reject = function() {
  this.status = 'rejected';
  return this.save();
};

module.exports = mongoose.model('Bid', bidSchema);
