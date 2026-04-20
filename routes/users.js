const express = require('express');
const multer = require('multer');
const path = require('path');
const {
  updateProfile,
  uploadAvatar,
  addPortfolioItem,
  updatePortfolioItem,
  deletePortfolioItem,
  getUserById,
  searchFreelancers
} = require('../controllers/userController');
const { auth } = require('../middleware/auth');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, 'uploads/');
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5000000 // 5MB default
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only images and documents are allowed.'));
    }
  }
});

// Public routes
router.get('/search', searchFreelancers);
router.get('/:id', getUserById);

// Protected routes
router.use(auth);

// Update profile
router.put('/profile', updateProfile);

// Upload avatar
router.post('/avatar', upload.single('avatar'), uploadAvatar);

// Portfolio routes
router.post('/portfolio', upload.array('images', 5), addPortfolioItem);
router.put('/portfolio/:id', updatePortfolioItem);
router.delete('/portfolio/:id', deletePortfolioItem);

module.exports = router;
