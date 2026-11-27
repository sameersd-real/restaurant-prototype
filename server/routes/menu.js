const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/menuController');
const { adminOnly } = require('../middleware/auth');
const { menuUpload } = require('../middleware/upload');

router.get('/categories', ctrl.getCategories);
router.get('/items', ctrl.getMenuItems);
router.get('/items/:id', ctrl.getMenuItem);

router.get('/admin/categories', adminOnly, ctrl.getAllCategories);
router.post('/admin/categories', adminOnly, menuUpload.single('image'), ctrl.createCategory);
router.put('/admin/categories/:id', adminOnly, menuUpload.single('image'), ctrl.updateCategory);
router.delete('/admin/categories/:id', adminOnly, ctrl.deleteCategory);

router.post('/admin/items', adminOnly, menuUpload.single('image'), ctrl.createMenuItem);
router.put('/admin/items/:id', adminOnly, menuUpload.single('image'), ctrl.updateMenuItem);
router.delete('/admin/items/:id', adminOnly, ctrl.deleteMenuItem);

module.exports = router;
