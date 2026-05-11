const express = require('express');
const {
  createReview,
  getProductReviews,
  deleteReview
} = require('../controllers/reviewController');
const { createReviewValidator } = require('../validators/reviewValidator');
const validateRequest = require('../middleware/validateRequest');
const auth = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/product/:productId', getProductReviews);
router.post('/product/:productId', auth, createReviewValidator, validateRequest, createReview);
router.delete('/:id', auth, deleteReview);

module.exports = router;
