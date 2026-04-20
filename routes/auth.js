const express = require('express');
const { register, login, getMe } = require('../controllers/authController');
const { auth } = require('../middleware/auth');
const { validateRegistration, validateLogin } = require('../middleware/validation');

const router = express.Router();

// Register user
router.post('/register', validateRegistration, register);

// Login user
router.post('/login', validateLogin, login);

// Get current user
router.get('/me', auth, getMe);

module.exports = router;
