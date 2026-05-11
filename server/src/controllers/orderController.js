const prisma = require('../config/prisma');

// @desc    Create new order
// @route   POST /api/orders
// @access  Private
const createOrder = async (req, res, next) => {
  try {
    const {
      items,
      shippingName,
      shippingPhone,
      shippingCountry,
      shippingCity,
      shippingStreet,
      paymentMethod
    } = req.body;

    // 1. Recalculate prices and validate stock on the backend
    const productIds = items.map(item => item.productId);
    const products = await prisma.product.findMany({
      where: { id: { in: productIds } },
      include: { images: { take: 1, orderBy: { sortOrder: 'asc' } } }
    });

    if (products.length !== productIds.length) {
      return res.status(400).json({ status: 'error', message: 'One or more products not found' });
    }

    let subtotalCents = 0;
    const orderItemsData = [];

    for (const item of items) {
      const product = products.find(p => p.id === item.productId);
      
      if (!product.isActive) {
        return res.status(400).json({ status: 'error', message: `Product ${product.name} is no longer available` });
      }

      if (product.stock < item.quantity) {
        return res.status(400).json({ status: 'error', message: `Insufficient stock for ${product.name}` });
      }

      const lineTotalCents = product.priceCents * item.quantity;
      subtotalCents += lineTotalCents;

      orderItemsData.push({
        productId: product.id,
        productNameSnapshot: product.name,
        productImageSnapshot: product.images[0]?.url || null,
        unitPriceCentsSnapshot: product.priceCents,
        quantity: item.quantity,
        lineTotalCents: lineTotalCents
      });
    }

    const shippingFeeCents = subtotalCents > 10000 ? 0 : 500; // Free shipping over $100
    const totalCents = subtotalCents + shippingFeeCents;

    // 2. Perform transaction: Create order, create items, and reduce stock
    const order = await prisma.$transaction(async (tx) => {
      // Create the order
      const newOrder = await tx.order.create({
        data: {
          userId: req.user.id,
          subtotalCents,
          shippingFeeCents,
          totalCents,
          shippingName,
          shippingPhone,
          shippingCountry,
          shippingCity,
          shippingStreet,
          paymentMethod: paymentMethod || 'CASH_ON_DELIVERY',
          items: {
            create: orderItemsData
          }
        },
        include: {
          items: true
        }
      });

      // Reduce product stock
      for (const item of items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              decrement: item.quantity
            }
          }
        });
      }

      return newOrder;
    });

    res.status(201).json({
      status: 'success',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get my orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = async (req, res, next) => {
  try {
    const orders = await prisma.order.findMany({
      where: { userId: req.user.id },
      include: { items: true },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      status: 'success',
      data: orders
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        items: true,
        user: { select: { name: true, email: true } }
      }
    });

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    // Check if user is owner or admin
    if (order.userId !== req.user.id && req.user.role !== 'ADMIN') {
      return res.status(403).json({ status: 'error', message: 'Not authorized to view this order' });
    }

    res.json({
      status: 'success',
      data: order
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all orders (Admin only)
// @route   GET /api/orders
// @access  Private/Admin
const getAllOrders = async (req, res, next) => {
  try {
    const { status, page = 1, limit = 10 } = req.query;

    const where = {};
    if (status) where.status = status;

    const [orders, total] = await Promise.all([
      prisma.order.findMany({
        where,
        include: {
          user: { select: { name: true, email: true } },
          items: true
        },
        orderBy: { createdAt: 'desc' },
        skip: (Number(page) - 1) * Number(limit),
        take: Number(limit)
      }),
      prisma.order.count({ where })
    ]);

    res.json({
      status: 'success',
      data: orders,
      pagination: {
        total,
        page: Number(page),
        limit: Number(limit),
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update order status (Admin only)
// @route   PUT /api/orders/:id/status
// @access  Private/Admin
const updateOrderStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const order = await prisma.order.findUnique({
      where: { id }
    });

    if (!order) {
      return res.status(404).json({ status: 'error', message: 'Order not found' });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status },
      include: { items: true }
    });

    res.json({
      status: 'success',
      data: updatedOrder
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus
};
