const Bid = require('../models/Bid');
const Job = require('../models/Job');
const Project = require('../models/Project');

// Place a bid on a job
const placeBid = async (req, res) => {
  try {
    const { amount, timeline, proposal, milestones } = req.body;
    const jobId = req.params.jobId;

    // Check if job exists and is open
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    if (job.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'Job is not open for bidding'
      });
    }

    // Check if user is not the client who posted the job
    if (job.client.toString() === req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Cannot bid on your own job'
      });
    }

    // Check if user has already bid
    const existingBid = await Bid.findOne({
      job: jobId,
      freelancer: req.user.id
    });

    if (existingBid) {
      return res.status(400).json({
        success: false,
        message: 'You have already placed a bid on this job'
      });
    }

    // Create new bid
    const bid = new Bid({
      job: jobId,
      freelancer: req.user.id,
      amount,
      timeline,
      proposal,
      milestones
    });

    await bid.save();

    // Add bid to job
    job.bids.push(bid._id);
    await job.updateBidCount();

    await bid.populate('freelancer', 'username profile.firstName profile.lastName profile.avatar');

    res.status(201).json({
      success: true,
      message: 'Bid placed successfully',
      data: bid
    });
  } catch (error) {
    console.error('Place bid error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while placing bid'
    });
  }
};

// Get all bids for a job
const getJobBids = async (req, res) => {
  try {
    const jobId = req.params.jobId;

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found'
      });
    }

    // Check if user is the client who posted the job or the bidder
    const isClient = job.client.toString() === req.user.id;
    
    let bids;
    if (isClient) {
      // Client can see all bids
      bids = await Bid.find({ job: jobId })
        .populate('freelancer', 'username profile.firstName profile.lastName profile.avatar profile.skills ratings')
        .sort({ createdAt: -1 });
    } else {
      // Freelancer can only see their own bids
      bids = await Bid.find({ job: jobId, freelancer: req.user.id })
        .populate('freelancer', 'username profile.firstName profile.lastName profile.avatar')
        .sort({ createdAt: -1 });
    }

    res.status(200).json({
      success: true,
      data: {
        items: bids,
        pagination: {
          page: 1,
          limit: bids.length,
          total: bids.length,
          pages: 1
        }
      }
    });
  } catch (error) {
    console.error('Get job bids error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching bids'
    });
  }
};

// Reject a bid
const rejectBid = async (req, res) => {
  try {
    const bidId = req.params.id;
    
    const bid = await Bid.findById(bidId).populate('job');
    if (!bid) {
      return res.status(404).json({
        success: false,
        message: 'Bid not found'
      });
    }

    const job = bid.job;
    
    // Check if user is the client who posted the job
    if (job.client.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the job client can reject bids'
      });
    }

    // Update bid status
    bid.status = 'rejected';
    await bid.save();

    res.status(200).json({
      success: true,
      message: 'Bid rejected successfully',
      data: bid
    });
  } catch (error) {
    console.error('Reject bid error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while rejecting bid'
    });
  }
};

// Withdraw a bid
const withdrawBid = async (req, res) => {
  try {
    const bidId = req.params.id;
    
    const bid = await Bid.findById(bidId);
    if (!bid) {
      return res.status(404).json({
        success: false,
        message: 'Bid not found'
      });
    }

    // Check if user is the freelancer who placed the bid
    if (bid.freelancer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only the bidder can withdraw their bid'
      });
    }

    // Check if bid is still pending
    if (bid.status !== 'pending') {
      return res.status(400).json({
        success: false,
        message: 'Cannot withdraw a bid that is not pending'
      });
    }

    // Update bid status
    bid.status = 'withdrawn';
    await bid.save();

    // Remove bid from job's bids array
    await Job.findByIdAndUpdate(bid.job, {
      $pull: { bids: bidId }
    });

    res.status(200).json({
      success: true,
      message: 'Bid withdrawn successfully',
      data: bid
    });
  } catch (error) {
    console.error('Withdraw bid error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while withdrawing bid'
    });
  }
};

// Get bids placed by current user
const getMyBids = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const bids = await Bid.find({ freelancer: req.user.id })
      .populate('job', 'title budget client status')
      .populate('job.client', 'username profile.firstName profile.lastName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Bid.countDocuments({ freelancer: req.user.id });

    res.status(200).json({
      success: true,
      data: {
        items: bids,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get my bids error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching your bids'
    });
  }
};

// Accept a bid
const acceptBid = async (req, res) => {
  try {
    const bidId = req.params.id;
    const bid = await Bid.findById(bidId).populate('job');

    if (!bid) {
      return res.status(404).json({
        success: false,
        message: 'Bid not found'
      });
    }

    // Check if user is the client who posted the job
    if (bid.job.client.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to accept this bid'
      });
    }

    // Check if job is still open
    if (bid.job.status !== 'open') {
      return res.status(400).json({
        success: false,
        message: 'Job is no longer open'
      });
    }

    // Accept the bid
    await bid.accept();

    // Update job status and hired freelancer
    bid.job.status = 'in-progress';
    bid.job.hiredFreelancer = bid.freelancer;
    await bid.job.save();

    // Reject all other bids for this job
    await Bid.updateMany(
      { job: bid.job._id, _id: { $ne: bid._id } },
      { status: 'rejected' }
    );

    // Create project
    const project = new Project({
      job: bid.job._id,
      client: bid.job.client,
      freelancer: bid.freelancer,
      bid: bid._id,
      totalAmount: bid.amount,
      milestones: bid.milestones
    });

    await project.save();

    await bid.populate('freelancer', 'username profile.firstName profile.lastName profile.email');

    res.status(200).json({
      success: true,
      message: 'Bid accepted and project created',
      data: { bid, project }
    });
  } catch (error) {
    console.error('Accept bid error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while accepting bid'
    });
  }
};



module.exports = {
  placeBid,
  getJobBids,
  getMyBids,
  acceptBid,
  rejectBid,
  withdrawBid
};
