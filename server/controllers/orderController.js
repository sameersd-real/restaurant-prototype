const Order = require('../models/Order');
const MenuItem = require('../models/MenuItem');
const RestaurantSettings = require('../models/RestaurantSettings');

exports.createOrder = async (req, res) => {
  try {
    const { items, deliveryAddress } = req.body;
    if (!items || !items.length)
      return res.status(400).json({ success: false, message: 'No items in order' });

    const orderItems = [];
    let subtotal = 0;
    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItemId);
      if (!menuItem)
        return res.status(400).json({ success: false, message: `Item not found` });
      if (!menuItem.isAvailable)
        return res.status(400).json({ success: false, message: `${menuItem.name} is not available` });
      const qty = parseInt(item.quantity, 10);
      if (qty < 1) return res.status(400).json({ success: false, message: 'Invalid quantity' });
      orderItems.push({ menuItem: menuItem._id, name: menuItem.name, price: menuItem.price, quantity: qty, image: menuItem.image });
      subtotal += menuItem.price * qty;
    }
    const totalQuantity = orderItems.reduce((s, i) => s + i.quantity, 0);
    const settings = await RestaurantSettings.findOne();
    const whatsappNumber = settings?.whatsappNumber || '';
    const restaurantName = settings?.restaurantName || 'Restaurant';

    const order = await Order.create({
      user: req.user._id,
      orderItems,
      deliveryAddress: deliveryAddress || req.user.address,
      totalQuantity,
      subtotal,
      total: subtotal
    });

    res.status(201).json({ success: true, data: order, whatsappNumber, restaurantName });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getMyOrders = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const skip = (page - 1) * limit;
    const [orders, total] = await Promise.all([
      Order.find({ user: req.user._id }).sort('-createdAt').skip(skip).limit(Number(limit)),
      Order.countDocuments({ user: req.user._id })
    ]);
    res.json({ success: true, data: orders, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name phone address');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (!req.isAdmin && order.user._id.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Access denied' });
    res.json({ success: true, data: order });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updateWhatsappStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    if (order.user.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Access denied' });
    order.whatsappHandoffStatus = 'Handoff initiated';
    await order.save();
    res.json({ success: true, data: order });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.adminGetOrders = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, dateFrom, dateTo } = req.query;
    const filter = {};
    if (status) filter.orderStatus = status;
    if (dateFrom || dateTo) {
      filter.createdAt = {};
      if (dateFrom) filter.createdAt.$gte = new Date(dateFrom);
      if (dateTo) filter.createdAt.$lte = new Date(dateTo + 'T23:59:59');
    }
    const skip = (page - 1) * limit;
    const [orders, total] = await Promise.all([
      Order.find(filter).populate('user', 'name phone address').sort('-createdAt').skip(skip).limit(Number(limit)),
      Order.countDocuments(filter)
    ]);
    res.json({ success: true, data: orders, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.adminUpdateOrderStatus = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    const allowed = ['Pending', 'Accepted', 'Preparing', 'Ready', 'Delivered', 'Rejected', 'Cancelled'];
    if (!allowed.includes(status))
      return res.status(400).json({ success: false, message: 'Invalid status' });
    const order = await Order.findByIdAndUpdate(
      req.params.id, { orderStatus: status, adminNotes }, { new: true }
    ).populate('user', 'name phone address');
    if (!order) return res.status(404).json({ success: false, message: 'Order not found' });
    res.json({ success: true, data: order });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
