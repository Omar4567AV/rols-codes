const prisma = require('../config/prisma');

// @desc    Get dashboard summary statistics
// @route   GET /api/admin/stats
// @access  Private/Admin
const getDashboardStats = async (req, res, next) => {
  try {
    const [
      totalUsers,
      productStats,
      totalCategories,
      orderStats,
      revenueStats,
      lowStockCount,
      reviewStats
    ] = await Promise.all([
      prisma.user.count(),
      prisma.product.aggregate({
        _count: { id: true },
        where: { isActive: true } // active products
      }),
      prisma.category.count(),
      prisma.order.groupBy({
        by: ['status'],
        _count: { id: true }
      }),
      prisma.order.aggregate({
        where: {
          NOT: { status: 'CANCELLED' }
        },
        _sum: { totalCents: true },
        _avg: { totalCents: true }
      }),
      prisma.product.count({
        where: {
          stock: { lte: 5 },
          isActive: true
        }
      }),
      prisma.review.aggregate({
        _count: { id: true },
        _avg: { rating: true }
      })
    ]);

    // Format order stats into a more usable object
    const ordersByStatus = {
      TOTAL: 0,
      PENDING: 0,
      PROCESSING: 0,
      SHIPPED: 0,
      DELIVERED: 0,
      CANCELLED: 0
    };

    orderStats.forEach(stat => {
      ordersByStatus[stat.status] = stat._count.id;
      ordersByStatus.TOTAL += stat._count.id;
    });

    res.json({
      status: 'success',
      data: {
        totalUsers,
        totalProducts: productStats._count.id,
        totalCategories,
        orders: ordersByStatus,
        totalRevenueCents: revenueStats._sum.totalCents || 0,
        averageOrderValueCents: Math.round(revenueStats._avg.totalCents || 0),
        lowStockCount,
        totalReviews: reviewStats._count.id,
        averageRating: parseFloat((reviewStats._avg.rating || 0).toFixed(2))
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get recent orders
// @route   GET /api/admin/recent-orders
// @access  Private/Admin
const getRecentOrders = async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { name: true, email: true }
        }
      }
    });

    res.json({
      status: 'success',
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get low stock products
// @route   GET /api/admin/low-stock-products
// @access  Private/Admin
const getLowStockProducts = async (req, res, next) => {
  try {
    const products = await prisma.product.findMany({
      where: {
        stock: { lte: 5 },
        isActive: true
      },
      orderBy: { stock: 'asc' },
      include: {
        category: { select: { name: true } }
      }
    });

    res.json({
      status: 'success',
      data: products
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get top selling products
// @route   GET /api/admin/top-products
// @access  Private/Admin
const getTopProducts = async (req, res, next) => {
  try {
    const topSellingItems = await prisma.orderItem.groupBy({
      by: ['productId'],
      _sum: {
        quantity: true,
        lineTotalCents: true
      },
      orderBy: {
        _sum: {
          quantity: 'desc'
        }
      },
      take: 5
    });

    // Fetch product details for the top items
    const productDetails = await prisma.product.findMany({
      where: {
        id: { in: topSellingItems.map(item => item.productId).filter(Boolean) }
      },
      select: {
        id: true,
        name: true,
        priceCents: true
      }
    });

    const data = topSellingItems.map(item => {
      const product = productDetails.find(p => p.id === item.productId);
      return {
        productId: item.productId,
        name: product ? product.name : 'Unknown Product',
        totalSold: item._sum.quantity,
        revenueCents: item._sum.lineTotalCents
      };
    });

    res.json({
      status: 'success',
      data
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get monthly sales stats for the last 6 months
// @route   GET /api/admin/sales/monthly
// @access  Private/Admin
const getMonthlySales = async (req, res, next) => {
  try {
    // We'll fetch orders from the last 6 months and group them in JavaScript
    // for database portability and simplicity in this milestone.
    const sixMonthsAgo = new Date();
    sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);

    const orders = await prisma.order.findMany({
      where: {
        createdAt: { gte: sixMonthsAgo },
        NOT: { status: 'CANCELLED' }
      },
      select: {
        totalCents: true,
        createdAt: true
      }
    });

    const monthlyStats = {};

    orders.forEach(order => {
      const month = order.createdAt.toISOString().substring(0, 7); // YYYY-MM
      if (!monthlyStats[month]) {
        monthlyStats[month] = { month, orders: 0, revenueCents: 0 };
      }
      monthlyStats[month].orders += 1;
      monthlyStats[month].revenueCents += order.totalCents;
    });

    // Sort by month ascending
    const data = Object.values(monthlyStats).sort((a, b) => a.month.localeCompare(b.month));

    res.json({
      status: 'success',
      data
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDashboardStats,
  getRecentOrders,
  getLowStockProducts,
  getTopProducts,
  getMonthlySales
};
