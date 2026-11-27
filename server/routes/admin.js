const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adminController');
const { adminOnly } = require('../middleware/auth');

router.get('/dashboard', adminOnly, ctrl.getDashboard);
router.get('/customers', adminOnly, ctrl.getCustomers);
router.get('/customers/:id', adminOnly, ctrl.getCustomerDetails);

module.exports = router;
