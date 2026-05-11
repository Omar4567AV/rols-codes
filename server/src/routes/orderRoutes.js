const express = require('express');
const {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus
} = require('../controllers/orderController');
const { createOrderValidator, updateOrderStatusValidator } = require('../validators/orderValidator');
const validateRequest = require('../middleware/validateRequest');
const auth = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');

const router = express.Router();

router.post('/', auth, createOrderValidator, validateRequest, createOrder);
router.get('/my-orders', auth, getMyOrders);
router.get('/:id', auth, getOrderById);

// Admin routes
router.get('/', auth, admin, getAllOrders);
router.put('/:id/status', auth, admin, updateOrderStatusValidator, validateRequest, updateOrderStatus);

module.exports = router;
