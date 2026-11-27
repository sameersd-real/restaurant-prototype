const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/reservationController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/admin/all', adminOnly, ctrl.adminGetReservations);
router.patch('/admin/:id/status', adminOnly, ctrl.adminUpdateReservation);

router.post('/', protect, ctrl.createReservation);
router.get('/my', protect, ctrl.getMyReservations);
router.patch('/:id/cancel', protect, ctrl.cancelReservation);

module.exports = router;
