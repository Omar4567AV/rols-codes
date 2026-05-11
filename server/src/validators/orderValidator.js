const { body } = require('express-validator');

const createOrderValidator = [
  body('items').isArray({ min: 1 }).withMessage('At least one item is required'),
  body('items.*.productId').notEmpty().withMessage('Product ID is required for each item'),
  body('items.*.quantity').isInt({ min: 1 }).withMessage('Quantity must be at least 1'),
  body('shippingName').notEmpty().withMessage('Shipping name is required'),
  body('shippingPhone').notEmpty().withMessage('Shipping phone is required'),
  body('shippingCountry').notEmpty().withMessage('Shipping country is required'),
  body('shippingCity').notEmpty().withMessage('Shipping city is required'),
  body('shippingStreet').notEmpty().withMessage('Shipping street is required'),
  body('paymentMethod').optional().isIn(['CASH_ON_DELIVERY', 'CARD']).withMessage('Invalid payment method'),
];

const updateOrderStatusValidator = [
  body('status').isIn(['PENDING', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED']).withMessage('Invalid order status'),
];

module.exports = {
  createOrderValidator,
  updateOrderStatusValidator
};
