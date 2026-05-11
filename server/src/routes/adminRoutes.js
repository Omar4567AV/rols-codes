const express = require('express');
const {
  getDashboardStats,
  getRecentOrders,
  getLowStockProducts,
  getTopProducts,
  getMonthlySales
} = require('../controllers/adminController');
const auth = require('../middleware/authMiddleware');
const admin = require('../middleware/adminMiddleware');

const router = express.Router();

// All routes are admin protected
router.use(auth);
router.use(admin);

router.get('/stats', getDashboardStats);
router.get('/recent-orders', getRecentOrders);
router.get('/low-stock-products', getLowStockProducts);
router.get('/top-products', getTopProducts);
router.get('/sales/monthly', getMonthlySales);

module.exports = router;
