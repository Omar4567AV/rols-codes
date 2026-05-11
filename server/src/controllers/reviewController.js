const prisma = require('../config/prisma');

// @desc    Create a product review
// @route   POST /api/reviews/product/:productId
// @access  Private
const createReview = async (req, res, next) => {
  try {
    const { productId } = req.params;
    const { rating, comment } = req.body;

    // 1. Check if product exists
    const product = await prisma.product.findUnique({
      where: { id: productId }
    });

    if (!product) {
      return res.status(404).json({ status: 'error', message: 'Product not found' });
    }

    // 2. Check if user already reviewed this product
    const existingReview = await prisma.review.findUnique({
      where: {
        productId_userId: {
          productId,
          userId: req.user.id
        }
      }
    });

    if (existingReview) {
      return res.status(400).json({ status: 'error', message: 'You have already reviewed this product' });
    }

    // 3. Optional: Check if user has purchased the product (DELIVERED status)
    const hasPurchased = await prisma.order.findFirst({
      where: {
        userId: req.user.id,
        status: 'DELIVERED',
        items: {
          some: {
            productId: productId
          }
        }
      }
    });

    if (!hasPurchased) {
      return res.status(403).json({ status: 'error', message: 'You can only review products you have purchased and received' });
    }

    // 4. Create review
    const review = await prisma.review.create({
      data: {
        rating,
        comment,
        productId,
        userId: req.user.id
      }
    });

    res.status(201).json({
      status: 'success',
      data: review
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reviews for a product
// @route   GET /api/reviews/product/:productId
// @access  Public
const getProductReviews = async (req, res, next) => {
  try {
    const { productId } = req.params;

    const reviews = await prisma.review.findMany({
      where: { productId },
      include: {
        user: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });

    res.json({
      status: 'success',
      data: reviews
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Private/Admin or Owner
const deleteReview = async (req, res, next) => {
  try {
    const { id } = req.params;

    const review = await prisma.review.findUnique({
      where: { id }
    });

    if (!review) {
      return res.status(404).json({ status: 'error', message: 'Review not found' });
    }

    // Only Admin or the user who wrote the review can delete it
    if (req.user.role !== 'ADMIN' && review.userId !== req.user.id) {
      return res.status(403).json({ status: 'error', message: 'Not authorized to delete this review' });
    }

    await prisma.review.delete({
      where: { id }
    });

    res.json({
      status: 'success',
      message: 'Review deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  createReview,
  getProductReviews,
  deleteReview
};
