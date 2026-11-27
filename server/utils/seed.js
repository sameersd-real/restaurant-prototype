require('dotenv').config();
const mongoose = require('mongoose');
const Admin = require('../models/Admin');
const User = require('../models/User');
const MenuCategory = require('../models/MenuCategory');
const MenuItem = require('../models/MenuItem');
const Review = require('../models/Review');
const RestaurantSettings = require('../models/RestaurantSettings');

const seed = async () => {
  const isReset = process.argv.includes('--reset');
  await mongoose.connect(process.env.MONGODB_URI);
  console.log('Connected to MongoDB');

  if (isReset) {
    await Promise.all([
      MenuItem.deleteMany({}),
      MenuCategory.deleteMany({}),
      RestaurantSettings.deleteMany({}),
      Review.deleteMany({})
    ]);
    console.log('Cleared existing menu, categories, settings & reviews (--reset)');
  }

  // 1. Admin Account
  const adminEmail = process.env.ADMIN_EMAIL || 'admin@theroyalspice.in';
  const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123';
  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await Admin.create({
      name: process.env.ADMIN_NAME || 'Royal Spice Admin',
      email: adminEmail,
      passwordHash: adminPassword
    });
    console.log('✅ Admin created:', adminEmail);
  } else {
    console.log('ℹ️  Admin already exists:', adminEmail);
  }

  // 2. Demo Customer Account
  const demoPhone = '+919876543210';
  let demoUser = await User.findOne({ phone: demoPhone });
  if (!demoUser) {
    demoUser = await User.create({
      name: 'Aarav Sharma',
      phone: demoPhone,
      address: '24B, Khan Market, New Delhi, 110003',
      passwordHash: 'Customer@123'
    });
    console.log('✅ Demo Customer created:', demoPhone);
  }

  // 3. Restaurant Settings (Indian Fine Dining + +91 WhatsApp)
  const existingSettings = await RestaurantSettings.findOne();
  if (!existingSettings) {
    await RestaurantSettings.create({
      restaurantName: 'The Royal Spice',
      description: 'Authentic Indian royal cuisine crafted with hand-roasted spices, slow-cooked curries, tandoor classics, and warm Indian hospitality.',
      phone: '+91 98765 43210',
      whatsappNumber: '919876543210',
      address: '42 Connaught Place, Outer Circle, New Delhi, 110001',
      email: 'namaste@theroyalspice.in',
      heroTagline: 'A Royal Feast of Authentic Indian Flavors',
      seatingCapacity: 80,
      openingHours: [
        { day: 'Monday', open: '11:30', close: '23:00', isClosed: false },
        { day: 'Tuesday', open: '11:30', close: '23:00', isClosed: false },
        { day: 'Wednesday', open: '11:30', close: '23:00', isClosed: false },
        { day: 'Thursday', open: '11:30', close: '23:30', isClosed: false },
        { day: 'Friday', open: '11:30', close: '23:30', isClosed: false },
        { day: 'Saturday', open: '11:00', close: '23:30', isClosed: false },
        { day: 'Sunday', open: '11:00', close: '23:00', isClosed: false }
      ],
      socialLinks: {
        facebook: 'https://facebook.com',
        instagram: 'https://instagram.com',
        twitter: 'https://twitter.com'
      },
      gallery: [
        { url: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80', caption: 'Royal Indian Thali & Curries' },
        { url: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=900&q=80', caption: 'Hyderabadi Dum Biryani' },
        { url: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=900&q=80', caption: 'Charcoal Tandoori Paneer Tikka' },
        { url: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=900&q=80', caption: 'Signature Butter Chicken' },
        { url: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=900&q=80', caption: 'Crispy Samosa & Chaat' },
        { url: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?auto=format&fit=crop&w=900&q=80', caption: 'Warm Fine Dining Ambiance' }
      ]
    });
    console.log('✅ Restaurant settings created');
  }

  // 4. Categories
  const catList = [
    { name: 'Starters & Tandoor', description: 'Charcoal-grilled kebabs, tikkas & crispy street chaat' },
    { name: 'Main Course', description: 'Rich slow-simmered gravies & royal curries' },
    { name: 'Biryani & Rice', description: 'Aromatic basmati rice layered with saffron & spices' },
    { name: 'Indian Breads', description: 'Hand-stretched naan, rotis & flaky parathas' },
    { name: 'Desserts & Mithai', description: 'Traditional Indian sweets crafted with ghee & cardamom' },
    { name: 'Beverages', description: 'Refreshing lassi, masala chai & coolers' }
  ];

  const catMap = {};
  for (let i = 0; i < catList.length; i++) {
    let cat = await MenuCategory.findOne({ name: catList[i].name });
    if (!cat) cat = await MenuCategory.create({ ...catList[i], sortOrder: i });
    catMap[catList[i].name] = cat._id;
  }
  console.log('✅ Categories created');

  // 5. Indian Menu Items (INR pricing + real imagery)
  const items = [
    {
      name: 'Paneer Tikka Shashlik',
      description: 'Cottage cheese cubes marinated in hung curd, Kashmiri chilli & ajwain, roasted in clay tandoor with bell peppers',
      price: 340,
      category: catMap['Starters & Tandoor'],
      isVeg: true,
      isFeatured: true,
      image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Punjabi Samosa Platter',
      description: 'Crisp golden pastry stuffed with spiced potatoes & green peas, served with tamarind & mint chutneys',
      price: 160,
      category: catMap['Starters & Tandoor'],
      isVeg: true,
      image: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Murgh Malai Kebab',
      description: 'Succulent boneless chicken marinated in cream, cashew paste, cardamom & white pepper, charcoal grilled',
      price: 390,
      category: catMap['Starters & Tandoor'],
      isVeg: false,
      isFeatured: true,
      image: 'https://images.unsplash.com/photo-1599487488170-d11ec9c172f0?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Old Delhi Butter Chicken',
      description: 'Tandoori chicken simmered in a velvety tomato-butter gravy finished with kasuri methi & fresh cream',
      price: 440,
      category: catMap['Main Course'],
      isVeg: false,
      isFeatured: true,
      image: 'https://images.unsplash.com/photo-1603894584373-5ac82b2ae398?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Dal Makhani',
      description: 'Black urad lentils slow-cooked overnight for 18 hours with tomatoes, ginger, white butter & cream',
      price: 310,
      category: catMap['Main Course'],
      isVeg: true,
      isFeatured: true,
      image: 'https://images.unsplash.com/photo-1546833999-b9f581a1996d?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Paneer Butter Masala',
      description: 'Soft cottage cheese simmered in rich spiced tomato & cashew gravy with aromatic Indian spices',
      price: 360,
      category: catMap['Main Course'],
      isVeg: true,
      image: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Rajasthani Laal Maas',
      description: 'Fiery slow-braised mutton curry cooked with Mathania red chillies, garlic & whole garam masala',
      price: 540,
      category: catMap['Main Course'],
      isVeg: false,
      image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Hyderabadi Dum Biryani',
      description: 'Long-grain basmati rice slow-cooked on dum with saffron, caramelized onions, mint & tender spiced chicken',
      price: 410,
      category: catMap['Biryani & Rice'],
      isVeg: false,
      isFeatured: true,
      image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Subz Zafrani Biryani',
      description: 'Fragrant saffron basmati rice layered with seasonal vegetables, paneer & roasted cashews, served with raita',
      price: 330,
      category: catMap['Biryani & Rice'],
      isVeg: true,
      image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Butter Garlic Naan',
      description: 'Leavened tandoori flatbread brushed with melted desi ghee, roasted garlic & fresh coriander',
      price: 90,
      category: catMap['Indian Breads'],
      isVeg: true,
      image: 'https://images.unsplash.com/photo-1601050690117-94f5f6fa8bd7?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Lachha Paratha',
      description: 'Multi-layered crisp whole wheat flatbread baked in the tandoor with pure ghee',
      price: 80,
      category: catMap['Indian Breads'],
      isVeg: true,
      image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Gulab Jamun (2 Pcs)',
      description: 'Warm melt-in-mouth khoya dumplings soaked in saffron & rose-cardamom sugar syrup',
      price: 150,
      category: catMap['Desserts & Mithai'],
      isVeg: true,
      isFeatured: true,
      image: 'https://images.unsplash.com/photo-1666190092159-3171cf0fbb12?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Kesar Rasmalai',
      description: 'Delicate cottage cheese patties poached in chilled saffron-pistachio sweetened milk',
      price: 180,
      category: catMap['Desserts & Mithai'],
      isVeg: true,
      image: 'https://images.unsplash.com/photo-1645177628172-a94c1f96e6db?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Amritsari Mango Lassi',
      description: 'Thick churned yogurt blended with Alphonso mango pulp, cardamom & crushed pistachios',
      price: 160,
      category: catMap['Beverages'],
      isVeg: true,
      image: 'https://images.unsplash.com/photo-1527661591475-527312dd65f5?auto=format&fit=crop&w=800&q=80'
    },
    {
      name: 'Kulhad Masala Chai',
      description: 'Slow-brewed Assam tea infused with crushed ginger, green cardamom, cinnamon & cloves',
      price: 80,
      category: catMap['Beverages'],
      isVeg: true,
      image: 'https://images.unsplash.com/photo-1561336313-0bd5e0b27ec8?auto=format&fit=crop&w=800&q=80'
    }
  ];

  for (const item of items) {
    const existing = await MenuItem.findOne({ name: item.name });
    if (!existing) await MenuItem.create(item);
  }
  console.log('✅ Indian Menu items created');

  // 6. Sample Approved Review
  const existingReview = await Review.findOne({ user: demoUser._id });
  if (!existingReview) {
    await Review.create({
      user: demoUser._id,
      rating: 5,
      comment: 'The Old Delhi Butter Chicken and Hyderabadi Dum Biryani are extraordinary! Warm hospitality and quick WhatsApp ordering.',
      status: 'Approved'
    });
    console.log('✅ Sample approved review created');
  }

  console.log('\n🎉 Seed complete!');
  console.log(`   Admin Login    : ${adminEmail} / ${adminPassword}`);
  console.log(`   Customer Login : ${demoPhone} / Customer@123`);
  process.exit(0);
};

seed().catch((err) => { console.error(err); process.exit(1); });
