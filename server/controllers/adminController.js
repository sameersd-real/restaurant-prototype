const User = require('../models/User');
const Order = require('../models/Order');
const TableBooking = require('../models/TableBooking');
const Review = require('../models/Review');

exports.getDashboard = async (req, res) => {
  try {
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [
      totalOrders, pendingOrders, completedOrders,
      totalReservations, pendingReservations,
      totalCustomers, pendingReviews,
      revenueData, recentOrders, upcomingReservations
    ] = await Promise.all([
      Order.countDocuments(),
      Order.countDocuments({ orderStatus: 'Pending' }),
      Order.countDocuments({ orderStatus: 'Delivered' }),
      TableBooking.countDocuments(),
      TableBooking.countDocuments({ status: 'Pending' }),
      User.countDocuments({ role: 'customer' }),
      Review.countDocuments({ status: 'Pending' }),
      Order.aggregate([
        { $match: { orderStatus: 'Delivered', createdAt: { $gte: thirtyDaysAgo } } },
        { $group: { _id: null, total: { $sum: '$total' } } }
      ]),
      Order.find().populate('user', 'name phone').sort('-createdAt').limit(5),
      TableBooking.find({ reservationDate: { $gte: new Date() }, status: 'Confirmed' })
        .populate('user', 'name phone').sort('reservationDate').limit(5)
    ]);
    res.json({
      success: true,
      data: {
        totalOrders, pendingOrders, completedOrders,
        totalReservations, pendingReservations,
        totalCustomers, pendingReviews,
        revenue30Days: revenueData[0]?.total || 0,
        recentOrders, upcomingReservations
      }
    });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getCustomers = async (req, res) => {
  try {
    const { page = 1, limit = 20, search } = req.query;
    const filter = { role: 'customer' };
    if (search) filter.$or = [{ name: new RegExp(search, 'i') }, { phone: new RegExp(search, 'i') }];
    const skip = (page - 1) * limit;
    const [users, total] = await Promise.all([
      User.find(filter).select('-passwordHash').sort('-createdAt').skip(skip).limit(Number(limit)),
      User.countDocuments(filter)
    ]);
    res.json({ success: true, data: users, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getCustomerDetails = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-passwordHash');
    if (!user) return res.status(404).json({ success: false, message: 'User not found' });
    const [orders, bookings] = await Promise.all([
      Order.find({ user: req.params.id }).sort('-createdAt').limit(10),
      TableBooking.find({ user: req.params.id }).sort('-reservationDate').limit(10)
    ]);
    res.json({ success: true, data: { user, orders, bookings } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
