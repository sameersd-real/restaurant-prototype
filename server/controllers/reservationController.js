const TableBooking = require('../models/TableBooking');
const RestaurantSettings = require('../models/RestaurantSettings');

const timeToMinutes = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m; };

exports.createReservation = async (req, res) => {
  try {
    const { reservationDate, fromTime, toTime, guestCount, customerName, customerPhone } = req.body;
    if (timeToMinutes(fromTime) >= timeToMinutes(toTime))
      return res.status(400).json({ success: false, message: 'From time must be before to time' });
    const resDate = new Date(reservationDate);
    resDate.setHours(0, 0, 0, 0);
    const today = new Date(); today.setHours(0, 0, 0, 0);
    if (resDate < today)
      return res.status(400).json({ success: false, message: 'Reservation date must not be in the past' });

    const settings = await RestaurantSettings.findOne();
    const capacity = settings?.seatingCapacity || 50;
    const overlapping = await TableBooking.find({
      reservationDate: resDate,
      status: 'Confirmed',
      $or: [{ fromTime: { $lt: toTime }, toTime: { $gt: fromTime } }]
    });
    const bookedGuests = overlapping.reduce((s, b) => s + b.guestCount, 0);
    if (bookedGuests + Number(guestCount) > capacity)
      return res.status(409).json({ success: false, message: `Only ${capacity - bookedGuests} seats available for that slot` });

    const booking = await TableBooking.create({
      user: req.user._id,
      customerName: customerName || req.user.name,
      customerPhone: customerPhone || req.user.phone,
      reservationDate: resDate,
      fromTime, toTime,
      guestCount: Number(guestCount)
    });
    res.status(201).json({ success: true, data: booking });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getMyReservations = async (req, res) => {
  try {
    const bookings = await TableBooking.find({ user: req.user._id }).sort('-reservationDate');
    res.json({ success: true, data: bookings });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.cancelReservation = async (req, res) => {
  try {
    const booking = await TableBooking.findById(req.params.id);
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    if (booking.user.toString() !== req.user._id.toString())
      return res.status(403).json({ success: false, message: 'Access denied' });
    if (!['Pending', 'Confirmed'].includes(booking.status))
      return res.status(400).json({ success: false, message: 'Cannot cancel this reservation' });
    booking.status = 'Cancelled';
    await booking.save();
    res.json({ success: true, data: booking });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.adminGetReservations = async (req, res) => {
  try {
    const { page = 1, limit = 20, status, dateFrom, dateTo } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (dateFrom || dateTo) {
      filter.reservationDate = {};
      if (dateFrom) filter.reservationDate.$gte = new Date(dateFrom);
      if (dateTo) filter.reservationDate.$lte = new Date(dateTo);
    }
    const skip = (page - 1) * limit;
    const [bookings, total] = await Promise.all([
      TableBooking.find(filter).populate('user', 'name phone').sort('reservationDate').skip(skip).limit(Number(limit)),
      TableBooking.countDocuments(filter)
    ]);
    res.json({ success: true, data: bookings, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.adminUpdateReservation = async (req, res) => {
  try {
    const { status, adminNotes } = req.body;
    const allowed = ['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'];
    if (!allowed.includes(status))
      return res.status(400).json({ success: false, message: 'Invalid status' });

    if (status === 'Confirmed') {
      const booking = await TableBooking.findById(req.params.id);
      if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
      const settings = await RestaurantSettings.findOne();
      const capacity = settings?.seatingCapacity || 50;
      const overlapping = await TableBooking.find({
        _id: { $ne: req.params.id },
        reservationDate: booking.reservationDate,
        status: 'Confirmed',
        $or: [{ fromTime: { $lt: booking.toTime }, toTime: { $gt: booking.fromTime } }]
      });
      const bookedGuests = overlapping.reduce((s, b) => s + b.guestCount, 0);
      if (bookedGuests + booking.guestCount > capacity)
        return res.status(409).json({ success: false, message: 'Confirming would exceed seating capacity' });
    }

    const booking = await TableBooking.findByIdAndUpdate(
      req.params.id, { status, adminNotes }, { new: true }
    ).populate('user', 'name phone');
    if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });
    res.json({ success: true, data: booking });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
