const Review = require('../models/Review');

exports.submitReview = async (req, res) => {
  try {
    const { rating, comment } = req.body;
    if (!rating || !comment) return res.status(400).json({ success: false, message: 'Rating and comment required' });
    const existing = await Review.findOne({ user: req.user._id });
    if (existing) return res.status(409).json({ success: false, message: 'You have already submitted a review' });
    const review = await Review.create({ user: req.user._id, rating, comment });
    res.status(201).json({ success: true, data: review });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getApprovedReviews = async (req, res) => {
  try {
    const reviews = await Review.find({ status: 'Approved' }).populate('user', 'name').sort('-createdAt');
    res.json({ success: true, data: reviews });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getMyReview = async (req, res) => {
  try {
    const review = await Review.findOne({ user: req.user._id });
    res.json({ success: true, data: review });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.adminGetReviews = async (req, res) => {
  try {
    const { status, rating, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (status) filter.status = status;
    if (rating) filter.rating = Number(rating);
    const skip = (page - 1) * limit;
    const [reviews, total] = await Promise.all([
      Review.find(filter).populate('user', 'name phone').sort('-createdAt').skip(skip).limit(Number(limit)),
      Review.countDocuments(filter)
    ]);
    res.json({ success: true, data: reviews, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.adminUpdateReview = async (req, res) => {
  try {
    const { status } = req.body;
    const review = await Review.findByIdAndUpdate(req.params.id, { status }, { new: true }).populate('user', 'name phone');
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, data: review });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.adminDeleteReview = async (req, res) => {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) return res.status(404).json({ success: false, message: 'Review not found' });
    res.json({ success: true, message: 'Review deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
