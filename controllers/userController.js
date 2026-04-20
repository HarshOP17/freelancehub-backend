const User = require('../models/User');

// Update user profile
const updateProfile = async (req, res) => {
  try {
    const allowedUpdates = [
      'profile.firstName',
      'profile.lastName',
      'profile.bio',
      'profile.phone',
      'profile.location',
      'profile.website',
      'skills',
      'experience'
    ];

    const updates = {};
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $set: updates },
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating profile'
    });
  }
};

// Upload avatar
const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded'
      });
    }

    const avatarUrl = `/uploads/${req.file.filename}`;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { 'profile.avatar': avatarUrl },
      { new: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully',
      data: {
        avatar: avatarUrl,
        user
      }
    });
  } catch (error) {
    console.error('Upload avatar error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while uploading avatar'
    });
  }
};

// Add portfolio item
const addPortfolioItem = async (req, res) => {
  try {
    const { title, description, projectUrl, technologies } = req.body;
    
    const portfolioItem = {
      title,
      description,
      projectUrl,
      technologies,
      images: req.files ? req.files.map(file => `/uploads/${file.filename}`) : []
    };

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $push: { portfolio: portfolioItem } },
      { new: true, runValidators: true }
    ).select('-password');

    res.status(201).json({
      success: true,
      message: 'Portfolio item added successfully',
      data: user
    });
  } catch (error) {
    console.error('Add portfolio item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding portfolio item'
    });
  }
};

// Update portfolio item
const updatePortfolioItem = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, projectUrl, technologies } = req.body;

    const user = await User.findById(req.user.id);
    const portfolioItem = user.portfolio.id(id);

    if (!portfolioItem) {
      return res.status(404).json({
        success: false,
        message: 'Portfolio item not found'
      });
    }

    portfolioItem.title = title || portfolioItem.title;
    portfolioItem.description = description || portfolioItem.description;
    portfolioItem.projectUrl = projectUrl || portfolioItem.projectUrl;
    portfolioItem.technologies = technologies || portfolioItem.technologies;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Portfolio item updated successfully',
      data: user
    });
  } catch (error) {
    console.error('Update portfolio item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating portfolio item'
    });
  }
};

// Delete portfolio item
const deletePortfolioItem = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findByIdAndUpdate(
      req.user.id,
      { $pull: { portfolio: { _id: id } } },
      { new: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      message: 'Portfolio item deleted successfully',
      data: user
    });
  } catch (error) {
    console.error('Delete portfolio item error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting portfolio item'
    });
  }
};

// Get user by ID (public profile)
const getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password -email')
      .populate('portfolio');

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.status(200).json({
      success: true,
      data: user
    });
  } catch (error) {
    console.error('Get user by ID error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching user'
    });
  }
};

// Search freelancers
const searchFreelancers = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    // Build filter
    const filter = { role: 'freelancer', isActive: true };
    
    if (req.query.skills) {
      const skills = req.query.skills.split(',').map(skill => skill.trim());
      filter.skills = { $in: skills };
    }
    
    if (req.query.experience) {
      filter['experience.level'] = req.query.experience;
    }

    // Search functionality
    if (req.query.search) {
      filter.$or = [
        { username: { $regex: req.query.search, $options: 'i' } },
        { 'profile.firstName': { $regex: req.query.search, $options: 'i' } },
        { 'profile.lastName': { $regex: req.query.search, $options: 'i' } },
        { skills: { $in: [new RegExp(req.query.search, 'i')] } }
      ];
    }

    const freelancers = await User.find(filter)
      .select('-password -email')
      .sort({ 'ratings.average': -1 })
      .skip(skip)
      .limit(limit);

    const total = await User.countDocuments(filter);

    res.status(200).json({
      success: true,
      data: {
        freelancers,
        pagination: {
          page,
          limit,
          total,
          pages: Math.ceil(total / limit)
        }
      }
    });
  } catch (error) {
    console.error('Search freelancers error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while searching freelancers'
    });
  }
};

module.exports = {
  updateProfile,
  uploadAvatar,
  addPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
  getUserById,
  searchFreelancers
};
