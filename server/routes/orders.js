const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/orderController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/admin/all', adminOnly, ctrl.adminGetOrders);
router.patch('/admin/:id/status', adminOnly, ctrl.adminUpdateOrderStatus);

router.post('/', protect, ctrl.createOrder);
router.get('/my', protect, ctrl.getMyOrders);
router.get('/:id', protect, ctrl.getOrder);
router.patch('/:id/whatsapp', protect, ctrl.updateWhatsappStatus);

module.exports = router;
