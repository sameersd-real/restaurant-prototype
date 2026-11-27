const mongoose = require('mongoose');

const galleryImageSchema = new mongoose.Schema({
  url: String,
  caption: { type: String, default: '' },
  uploadedAt: { type: Date, default: Date.now }
});

const openingHourSchema = new mongoose.Schema({
  day: String,
  open: String,
  close: String,
  isClosed: { type: Boolean, default: false }
}, { _id: false });

const restaurantSettingsSchema = new mongoose.Schema({
  restaurantName: { type: String, default: 'Restaurant Name' },
  logo: { type: String, default: '' },
  description: { type: String, default: '' },
  phone: { type: String, default: '' },
  whatsappNumber: { type: String, default: '' },
  address: { type: String, default: '' },
  email: { type: String, default: '' },
  heroTagline: { type: String, default: 'Where Every Meal is a Memory' },
  openingHours: [openingHourSchema],
  socialLinks: {
    facebook: { type: String, default: '' },
    instagram: { type: String, default: '' },
    twitter: { type: String, default: '' },
    youtube: { type: String, default: '' }
  },
  seatingCapacity: { type: Number, default: 50 },
  gallery: [galleryImageSchema]
}, { timestamps: true });

module.exports = mongoose.model('RestaurantSettings', restaurantSettingsSchema);
