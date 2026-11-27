const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/settingsController');
const { adminOnly } = require('../middleware/auth');
const { settingsUpload, galleryUpload } = require('../middleware/upload');

router.get('/', ctrl.getSettings);
router.put('/admin', adminOnly, settingsUpload.single('logo'), ctrl.updateSettings);
router.post('/admin/gallery', adminOnly, galleryUpload.single('image'), ctrl.addGalleryImage);
router.delete('/admin/gallery/:imageId', adminOnly, ctrl.deleteGalleryImage);

module.exports = router;
