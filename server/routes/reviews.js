const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/reviewController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/admin/all', adminOnly, ctrl.adminGetReviews);
router.patch('/admin/:id', adminOnly, ctrl.adminUpdateReview);
router.delete('/admin/:id', adminOnly, ctrl.adminDeleteReview);

router.get('/', ctrl.getApprovedReviews);
router.post('/', protect, ctrl.submitReview);
router.get('/my', protect, ctrl.getMyReview);

module.exports = router;
