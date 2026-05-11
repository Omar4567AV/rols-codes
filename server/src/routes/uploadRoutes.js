const express = require('express');
const {
  uploadProductImage,
  uploadCategoryImage,
  deleteImage
} = require('../controllers/uploadController');
const upload = require('../middleware/uploadMiddleware');
const auth = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');

const router = express.Router();

// Product images (up to 5)
router.post('/product', auth, admin, upload.array('images', 5), uploadProductImage);

// Category image
router.post('/category', auth, admin, upload.single('image'), uploadCategoryImage);

// Delete image
router.delete('/', auth, admin, deleteImage);

module.exports = router;
