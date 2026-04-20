const Project = require('../models/Project');

// Get all projects for current user
const getMyProjects = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const filter = {
      $or: [
        { client: req.user.id },
        { freelancer: req.user.id }
      ]
    };

    if (req.query.status) {
      filter.status = req.query.status;
    }

    const projects = await Project.find(filter)
      .populate('job', 'title description')
      .populate('client', 'username profile.firstName profile.lastName profile.avatar')
      .populate('freelancer', 'username profile.firstName profile.lastName profile.avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const total = await Project.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        projects,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Get my projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching projects'
    });
  }
};

// Get single project by ID
const getProject = async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('job', 'title description')
      .populate('client', 'username profile.firstName profile.lastName profile.avatar')
      .populate('freelancer', 'username profile.firstName profile.lastName profile.avatar')
      .populate('bid', 'amount timeline proposal')
      .populate('messages.sender', 'username profile.firstName profile.lastName profile.avatar');

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user is involved in the project
    if (project.client._id.toString() !== req.user.id && 
        project.freelancer._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view this project'
      });
    }

    res.status(200).json({
      success: true,
      data: project
    });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching project'
    });
  }
};

// Send message in project
const sendMessage = async (req, res) => {
  try {
    const { content } = req.body;
    const projectId = req.params.id;

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user is involved in the project
    if (project.client.toString() !== req.user.id && 
        project.freelancer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to send messages in this project'
      });
    }

    const message = {
      sender: req.user.id,
      content,
      attachments: req.files ? req.files.map(file => ({
        filename: file.originalname,
        url: `/uploads/${file.filename}`,
        size: file.size
      })) : []
    };

    project.messages.push(message);
    await project.save();

    await project.populate('messages.sender', 'username profile.firstName profile.lastName profile.avatar');

    res.status(201).json({
      success: true,
      message: 'Message sent successfully',
      data: project.messages[project.messages.length - 1]
    });
  } catch (error) {
    console.error('Send message error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while sending message'
    });
  }
};

// Update milestone status
const updateMilestone = async (req, res) => {
  try {
    const { milestoneId, status, deliverables } = req.body;
    const projectId = req.params.id;

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if user is the freelancer (for submitting) or client (for approving)
    const milestone = project.milestones.id(milestoneId);
    if (!milestone) {
      return res.status(404).json({
        success: false,
        message: 'Milestone not found'
      });
    }

    if (status === 'completed') {
      // Only freelancer can mark as completed
      if (project.freelancer.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Only freelancer can submit milestone'
        });
      }
      milestone.status = 'completed';
      milestone.submittedAt = new Date();
      if (deliverables) {
        milestone.deliverables = deliverables;
      }
    } else if (status === 'approved') {
      // Only client can approve
      if (project.client.toString() !== req.user.id) {
        return res.status(403).json({
          success: false,
          message: 'Only client can approve milestone'
        });
      }
      milestone.status = 'approved';
      milestone.approvedAt = new Date();
    }

    await project.save();

    res.status(200).json({
      success: true,
      message: `Milestone ${status} successfully`,
      data: milestone
    });
  } catch (error) {
    console.error('Update milestone error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating milestone'
    });
  }
};

// Complete project
const completeProject = async (req, res) => {
  try {
    const projectId = req.params.id;

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Only client can complete project
    if (project.client.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Only client can complete project'
      });
    }

    // Check if all milestones are approved
    const allMilestonesApproved = project.milestones.every(
      milestone => milestone.status === 'approved'
    );

    if (!allMilestonesApproved) {
      return res.status(400).json({
        success: false,
        message: 'All milestones must be approved before completing project'
      });
    }

    await project.complete();

    res.status(200).json({
      success: true,
      message: 'Project completed successfully',
      data: project
    });
  } catch (error) {
    console.error('Complete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while completing project'
    });
  }
};

// Rate and review
const rateProject = async (req, res) => {
  try {
    const { score, review } = req.body;
    const projectId = req.params.id;

    const project = await Project.findById(projectId);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }

    // Check if project is completed
    if (project.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Can only rate completed projects'
      });
    }

    // Determine rating type based on user role
    if (project.client.toString() === req.user.id) {
      // Client rating freelancer
      project.rating.freelancerRating = { score, review, ratedAt: new Date() };
    } else if (project.freelancer.toString() === req.user.id) {
      // Freelancer rating client
      project.rating.clientRating = { score, review, ratedAt: new Date() };
    } else {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to rate this project'
      });
    }

    await project.save();

    res.status(200).json({
      success: true,
      message: 'Rating submitted successfully',
      data: project.rating
    });
  } catch (error) {
    console.error('Rate project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while rating project'
    });
  }
};

module.exports = {
  getMyProjects,
  getProject,
  sendMessage,
  updateMilestone,
  completeProject,
  rateProject
};
