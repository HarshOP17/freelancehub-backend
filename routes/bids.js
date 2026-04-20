const express = require('express');
const {
  placeBid,
  getJobBids,
  getMyBids,
  acceptBid,
  rejectBid,
  withdrawBid
} = require('../controllers/bidController');
const { auth, authorize } = require('../middleware/auth');
const { validateBid } = require('../middleware/validation');

const router = express.Router();

// All routes are protected
router.use(auth);

// Place bid on a job (freelancer only)
router.post('/job/:jobId', authorize('freelancer'), validateBid, placeBid);

// Get bids for a specific job
router.get('/job/:jobId', getJobBids);

// Get current user's bids
router.get('/my/bids', getMyBids);

// Accept bid (client only)
router.put('/:id/accept', authorize('client'), acceptBid);

// Reject bid (client only)
router.put('/:id/reject', authorize('client'), rejectBid);

// Withdraw bid (freelancer only)
router.put('/:id/withdraw', authorize('freelancer'), withdrawBid);

module.exports = router;
