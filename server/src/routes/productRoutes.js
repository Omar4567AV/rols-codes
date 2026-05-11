const express = require('express');
const {
  getProducts,
  getProductById,
  getProductBySlug,
  createProduct,
  updateProduct,
  deleteProduct
} = require('../controllers/productController');
const { productValidator } = require('../validators/productValidator');
const validateRequest = require('../middleware/validateRequest');
const auth = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/', getProducts);
router.get('/:id', getProductById);
router.get('/slug/:slug', getProductBySlug);

router.post('/', auth, admin, productValidator, validateRequest, createProduct);
router.put('/:id', auth, admin, productValidator, validateRequest, updateProduct);
router.delete('/:id', auth, admin, deleteProduct);

module.exports = router;
