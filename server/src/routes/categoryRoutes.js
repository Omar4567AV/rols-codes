const express = require('express');
const {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory
} = require('../controllers/categoryController');
const { categoryValidator } = require('../validators/categoryValidator');
const validateRequest = require('../middleware/validateRequest');
const auth = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');

const router = express.Router();

router.get('/', getCategories);
router.post('/', auth, admin, categoryValidator, validateRequest, createCategory);
router.put('/:id', auth, admin, categoryValidator, validateRequest, updateCategory);
router.delete('/:id', auth, admin, deleteCategory);

module.exports = router;
