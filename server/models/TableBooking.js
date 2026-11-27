const mongoose = require('mongoose');

const tableBookingSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  customerName: { type: String, required: true },
  customerPhone: { type: String, required: true },
  reservationDate: { type: Date, required: true },
  fromTime: { type: String, required: true },
  toTime: { type: String, required: true },
  guestCount: { type: Number, required: true, min: 1 },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'],
    default: 'Pending'
  },
  adminNotes: { type: String }
}, { timestamps: true });

tableBookingSchema.index({ user: 1 });
tableBookingSchema.index({ reservationDate: 1 });

module.exports = mongoose.model('TableBooking', tableBookingSchema);
