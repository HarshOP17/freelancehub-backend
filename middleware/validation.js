const Joi = require('joi');

const validateRegistration = (req, res, next) => {
  const schema = Joi.object({
    username: Joi.string().min(3).max(30).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid('client', 'freelancer').required(),
    profile: Joi.object({
      firstName: Joi.string().required(),
      lastName: Joi.string().required(),
      bio: Joi.string().max(500),
      phone: Joi.string(),
      location: Joi.string(),
      website: Joi.string().uri()
    }).required()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  next();
};

const validateLogin = (req, res, next) => {
  const schema = Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  next();
};

const validateJob = (req, res, next) => {
  const schema = Joi.object({
    title: Joi.string().max(100).required(),
    description: Joi.string().max(2000).required(),
    category: Joi.string().valid(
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
    ).required(),
    skills: Joi.array().items(Joi.string()).min(1).required(),
    budget: Joi.object({
      type: Joi.string().valid('fixed', 'hourly').required(),
      min: Joi.number().min(1).required(),
      max: Joi.number().min(1).required()
    }).required(),
    duration: Joi.string().valid(
      'less-than-1-month',
      '1-3-months',
      '3-6-months',
      'more-than-6-months'
    ).required(),
    experience: Joi.string().valid('entry', 'intermediate', 'expert'),
    location: Joi.string().valid('remote', 'onsite', 'hybrid'),
    deadline: Joi.date()
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  next();
};

const validateBid = (req, res, next) => {
  const schema = Joi.object({
    amount: Joi.number().min(1).required(),
    timeline: Joi.number().min(1).required(),
    proposal: Joi.string().max(1000).required(),
    milestones: Joi.array().items(
      Joi.object({
        title: Joi.string().required(),
        description: Joi.string().required(),
        amount: Joi.number().min(1).required(),
        deadline: Joi.date().required()
      })
    )
  });

  const { error } = schema.validate(req.body);
  if (error) {
    return res.status(400).json({
      success: false,
      message: error.details[0].message
    });
  }
  next();
};

module.exports = {
  validateRegistration,
  validateLogin,
  validateJob,
  validateBid
};
