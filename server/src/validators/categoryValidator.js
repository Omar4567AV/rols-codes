const { body } = require('express-validator');

const categoryValidator = [
  body('name').notEmpty().withMessage('Category name is required'),
  body('description').optional().isString(),
  body('imageUrl').optional().isURL().withMessage('Please provide a valid image URL'),
];

module.exports = {
  categoryValidator
};
