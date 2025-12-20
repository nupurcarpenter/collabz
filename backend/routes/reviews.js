const express = require('express');
const {
  createReview,
  getCreatorReviews,
  getBrandReviews,
  markHelpful
} = require('../controllers/reviewController');

const router = express.Router();

const { protect } = require('../middleware/auth');

router.post('/:collaborationId', protect, createReview);
router.get('/creator/:creatorId', getCreatorReviews);
router.get('/brand/:brandId', getBrandReviews);
router.put('/:id/helpful', protect, markHelpful);

module.exports = router;

