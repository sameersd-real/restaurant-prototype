const MenuCategory = require('../models/MenuCategory');
const MenuItem = require('../models/MenuItem');

exports.getCategories = async (req, res) => {
  try {
    const categories = await MenuCategory.find({ isActive: true }).sort('sortOrder');
    res.json({ success: true, data: categories });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getAllCategories = async (req, res) => {
  try {
    const categories = await MenuCategory.find().sort('sortOrder');
    res.json({ success: true, data: categories });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.createCategory = async (req, res) => {
  try {
    const { name, description, sortOrder } = req.body;
    const image = req.file ? `/uploads/menu/${req.file.filename}` : '';
    const category = await MenuCategory.create({ name, description, image, sortOrder: sortOrder || 0 });
    res.status(201).json({ success: true, data: category });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updateCategory = async (req, res) => {
  try {
    const { name, description, sortOrder, isActive } = req.body;
    const update = { name, description, sortOrder, isActive: isActive === 'true' || isActive === true };
    if (req.file) update.image = `/uploads/menu/${req.file.filename}`;
    const category = await MenuCategory.findByIdAndUpdate(req.params.id, update, { new: true });
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, data: category });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.deleteCategory = async (req, res) => {
  try {
    const category = await MenuCategory.findByIdAndDelete(req.params.id);
    if (!category) return res.status(404).json({ success: false, message: 'Category not found' });
    res.json({ success: true, message: 'Category deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getMenuItems = async (req, res) => {
  try {
    const { category, search, available, featured, page = 1, limit = 20 } = req.query;
    const filter = {};
    if (category) filter.category = category;
    if (available === 'true') filter.isAvailable = true;
    if (featured === 'true') filter.isFeatured = true;
    if (search) {
      filter.$or = [
        { name: new RegExp(search, 'i') },
        { description: new RegExp(search, 'i') }
      ];
    }
    const skip = (page - 1) * limit;
    const [items, total] = await Promise.all([
      MenuItem.find(filter).populate('category', 'name').skip(skip).limit(Number(limit)).sort('-createdAt'),
      MenuItem.countDocuments(filter)
    ]);
    res.json({ success: true, data: items, pagination: { page: Number(page), limit: Number(limit), total, pages: Math.ceil(total / limit) } });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.getMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id).populate('category', 'name');
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.createMenuItem = async (req, res) => {
  try {
    const { name, description, price, category, isAvailable, isFeatured, isVeg } = req.body;
    const image = req.file ? `/uploads/menu/${req.file.filename}` : (req.body.image || '');
    const item = await MenuItem.create({
      name, description, price, category,
      isVeg: isVeg !== 'false' && isVeg !== false,
      isAvailable: isAvailable !== 'false' && isAvailable !== false,
      isFeatured: isFeatured === 'true' || isFeatured === true,
      image
    });
    await item.populate('category', 'name');
    res.status(201).json({ success: true, data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.updateMenuItem = async (req, res) => {
  try {
    const { name, description, price, category, isAvailable, isFeatured, isVeg } = req.body;
    const update = {
      name, description, price, category,
      isVeg: isVeg === 'true' || isVeg === true,
      isAvailable: isAvailable === 'true' || isAvailable === true,
      isFeatured: isFeatured === 'true' || isFeatured === true
    };
    if (req.file) update.image = `/uploads/menu/${req.file.filename}`;
    const item = await MenuItem.findByIdAndUpdate(req.params.id, update, { new: true }).populate('category', 'name');
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, data: item });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};

exports.deleteMenuItem = async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndDelete(req.params.id);
    if (!item) return res.status(404).json({ success: false, message: 'Item not found' });
    res.json({ success: true, message: 'Item deleted' });
  } catch (err) { res.status(500).json({ success: false, message: err.message }); }
};
