const express = require('express');
const router = express.Router();
const rateLimit = require('express-rate-limit');
const ctrl = require('../controllers/authController');
const { protect } = require('../middleware/auth');

const limiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 9999, message: { success: false, message: 'Too many requests' } });

router.post('/register', limiter, ctrl.register);
router.post('/login', limiter, ctrl.login);
router.post('/admin/login', limiter, ctrl.adminLogin);
router.get('/me', protect, ctrl.getMe);
router.put('/profile', protect, ctrl.updateProfile);

module.exports = router;
