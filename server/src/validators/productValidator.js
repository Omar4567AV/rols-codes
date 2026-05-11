const { body } = require('express-validator');

const productValidator = [
  body('name').notEmpty().withMessage('Product name is required'),
  body('categoryId').notEmpty().withMessage('Category ID is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('priceCents').isInt({ min: 0 }).withMessage('Price in cents must be a positive integer'),
  body('stock').isInt({ min: 0 }).withMessage('Stock must be a non-negative integer'),
  body('sku').optional().isString(),
  body('images').optional().isArray().withMessage('Images must be an array of image objects'),
  body('tags').optional().isArray().withMessage('Tags must be an array of strings'),
];

module.exports = {
  productValidator
};
