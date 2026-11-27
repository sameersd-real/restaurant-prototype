const multer = require('multer');
const path = require('path');

const createStorage = (dest) => multer.diskStorage({
  destination: (req, file, cb) => cb(null, path.join(__dirname, '..', dest)),
  filename: (req, file, cb) => {
    const unique = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, unique + path.extname(file.originalname));
  }
});

const fileFilter = (req, file, cb) => {
  if (/jpeg|jpg|png|gif|webp/.test(file.mimetype)) return cb(null, true);
  cb(new Error('Only image files are allowed'));
};

const limits = { fileSize: 5 * 1024 * 1024 };

exports.menuUpload = multer({ storage: createStorage('uploads/menu'), fileFilter, limits });
exports.galleryUpload = multer({ storage: createStorage('uploads/gallery'), fileFilter, limits });
exports.settingsUpload = multer({ storage: createStorage('uploads/settings'), fileFilter, limits });
