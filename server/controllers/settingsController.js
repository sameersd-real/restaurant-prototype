const RestaurantSettings = require('../models/RestaurantSettings');

const getOrCreate = async () => {
  let settings = await RestaurantSettings.findOne();
  if (!settings) settings = await RestaurantSettings.create({});
  return settings;
};

exports.getSettings = async (req, res) => {
  try {
    const settings = await getOrCreate();
    res.json({ success: true, data: settings });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updateSettings = async (req, res) => {
  try {
    const settings = await getOrCreate();
    const fields = ['restaurantName', 'description', 'phone', 'whatsappNumber', 'address', 'email', 'seatingCapacity', 'heroTagline'];
    for (const f of fields) {
      if (req.body[f] !== undefined) settings[f] = req.body[f];
    }
    if (req.body.openingHours) {
      try { settings.openingHours = JSON.parse(req.body.openingHours); } catch {}
    }
    if (req.body.socialLinks) {
      try { settings.socialLinks = JSON.parse(req.body.socialLinks); } catch {}
    }
    if (req.file) settings.logo = `/uploads/settings/${req.file.filename}`;
    await settings.save();
    res.json({ success: true, data: settings });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.addGalleryImage = async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No image uploaded' });
    const settings = await getOrCreate();
    const image = { url: `/uploads/gallery/${req.file.filename}`, caption: req.body.caption || '' };
    settings.gallery.push(image);
    await settings.save();
    res.json({ success: true, data: settings.gallery[settings.gallery.length - 1] });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.deleteGalleryImage = async (req, res) => {
  try {
    const settings = await getOrCreate();
    settings.gallery = settings.gallery.filter(g => g._id.toString() !== req.params.imageId);
    await settings.save();
    res.json({ success: true, message: 'Image deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
