const Review = require('../models/Review');
const Collaboration = require('../models/Collaboration');
const Creator = require('../models/Creator');
const Brand = require('../models/Brand');

// @desc    Create review
// @route   POST /api/reviews/:collaborationId
// @access  Private
exports.createReview = async (req, res) => {
  try {
    const collaboration = await Collaboration.findById(req.params.collaborationId);

    if (!collaboration) {
      return res.status(404).json({
        success: false,
        message: 'Collaboration not found'
      });
    }

    // Check if collaboration is completed
    if (collaboration.status !== 'completed') {
      return res.status(400).json({
        success: false,
        message: 'Can only review completed collaborations'
      });
    }

    // Determine reviewer and reviewee
    const creator = await Creator.findOne({ user: req.user.id });
    const brand = await Brand.findOne({ user: req.user.id });

    let reviewerModel, reviewerId, revieweeModel, revieweeId;

    if (creator && collaboration.creator.toString() === creator._id.toString()) {
      reviewerModel = 'Creator';
      reviewerId = creator._id;
      revieweeModel = 'Brand';
      revieweeId = collaboration.brand;
    } else if (brand && collaboration.brand.toString() === brand._id.toString()) {
      reviewerModel = 'Brand';
      reviewerId = brand._id;
      revieweeModel = 'Creator';
      revieweeId = collaboration.creator;
    } else {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to review this collaboration'
      });
    }

    // Check if already reviewed
    const existingReview = await Review.findOne({
      collaboration: collaboration._id,
      reviewer: reviewerId
    });

    if (existingReview) {
      return res.status(400).json({
        success: false,
        message: 'You have already reviewed this collaboration'
      });
    }

    // Create review
    const review = await Review.create({
      collaboration: collaboration._id,
      reviewer: reviewerId,
      reviewerModel: reviewerModel,
      reviewee: revieweeId,
      revieweeModel: revieweeModel,
      rating: req.body.rating,
      categories: req.body.categories,
      review: req.body.review,
      pros: req.body.pros,
      cons: req.body.cons,
      wouldWorkAgain: req.body.wouldWorkAgain
    });

    // Update collaboration ratings
    if (reviewerModel === 'Creator') {
      collaboration.ratings.creatorRating = {
        rating: req.body.rating,
        review: req.body.review,
        date: Date.now()
      };
    } else {
      collaboration.ratings.brandRating = {
        rating: req.body.rating,
        review: req.body.review,
        date: Date.now()
      };
    }

    await collaboration.save();

    res.status(201).json({
      success: true,
      data: review
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get reviews for a creator
// @route   GET /api/reviews/creator/:creatorId
// @access  Public
exports.getCreatorReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      reviewee: req.params.creatorId,
      revieweeModel: 'Creator'
    })
      .populate('reviewer', 'brandName logo')
      .populate('collaboration', 'campaign')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get reviews for a brand
// @route   GET /api/reviews/brand/:brandId
// @access  Public
exports.getBrandReviews = async (req, res) => {
  try {
    const reviews = await Review.find({
      reviewee: req.params.brandId,
      revieweeModel: 'Brand'
    })
      .populate('reviewer', 'displayName')
      .populate('collaboration', 'campaign')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: reviews.length,
      data: reviews
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Mark review as helpful
// @route   PUT /api/reviews/:id/helpful
// @access  Private
exports.markHelpful = async (req, res) => {
  try {
    const review = await Review.findById(req.params.id);

    if (!review) {
      return res.status(404).json({
        success: false,
        message: 'Review not found'
      });
    }

    review.helpful += 1;
    await review.save();

    res.status(200).json({
      success: true,
      data: review
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

