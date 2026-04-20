const express = require('express');
const multer = require('multer');
const path = require('path');
const {
  getMyProjects,
  getProject,
  sendMessage,
  updateMilestone,
  completeProject,
  rateProject
} = require('../controllers/projectController');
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
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 5000000
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|zip|rar/;
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowedTypes.test(file.mimetype);

    if (mimetype && extname) {
      return cb(null, true);
    } else {
      cb(new Error('Invalid file type'));
    }
  }
});

// All routes are protected
router.use(auth);

// Get current user's projects
router.get('/', getMyProjects);

// Get single project
router.get('/:id', getProject);

// Send message in project
router.post('/:id/message', upload.array('attachments', 5), sendMessage);

// Update milestone
router.put('/:id/milestone', updateMilestone);

// Complete project
router.put('/:id/complete', completeProject);

// Rate project
router.post('/:id/rate', rateProject);

module.exports = router;
