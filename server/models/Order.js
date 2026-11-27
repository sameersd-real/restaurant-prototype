const mongoose = require('mongoose');

const orderItemSchema = new mongoose.Schema({
  menuItem: { type: mongoose.Schema.Types.ObjectId, ref: 'MenuItem' },
  name: { type: String, required: true },
  price: { type: Number, required: true },
  quantity: { type: Number, required: true, min: 1 },
  image: { type: String }
}, { _id: false });

const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  orderItems: [orderItemSchema],
  deliveryAddress: { type: String, required: true },
  totalQuantity: { type: Number, required: true },
  subtotal: { type: Number, required: true },
  total: { type: Number, required: true },
  orderStatus: {
    type: String,
    enum: ['Pending', 'Accepted', 'Preparing', 'Ready', 'Delivered', 'Rejected', 'Cancelled'],
    default: 'Pending'
  },
  whatsappHandoffStatus: {
    type: String,
    enum: ['Not initiated', 'Handoff initiated'],
    default: 'Not initiated'
  },
  adminNotes: { type: String }
}, { timestamps: true });

orderSchema.index({ user: 1 });
orderSchema.index({ orderStatus: 1 });
orderSchema.index({ createdAt: -1 });

module.exports = mongoose.model('Order', orderSchema);
