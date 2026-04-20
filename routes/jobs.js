const express = require('express');
const {
  createJob,
  getJobs,
  getJob,
  updateJob,
  deleteJob,
  getMyJobs
} = require('../controllers/jobController');
const { auth, authorize } = require('../middleware/auth');
const { validateJob } = require('../middleware/validation');

const router = express.Router();

// Public routes
router.get('/', getJobs);
router.get('/:id', getJob);

// Protected routes
router.use(auth);

// Client only routes
router.post('/', authorize('client'), validateJob, createJob);
router.get('/my/jobs', authorize('client'), getMyJobs);
router.put('/:id', authorize('client'), updateJob);
router.delete('/:id', authorize('client'), deleteJob);

module.exports = router;
