const Creator = require('../models/Creator');
const Brand = require('../models/Brand');
const Message = require('../models/Message');

// @desc    Get all creators with reach data (for brands)
// @route   GET /api/brand-creator/discover
// @access  Private (Brand only)
exports.discoverCreators = async (req, res) => {
  try {
    const { category, minFollowers, maxFollowers, platform, sortBy } = req.query;

    // Build query
    let query = {
      'reachVisibility.showToAllBrands': true,
      isAvailable: true
    };

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Filter by platform
    if (platform) {
      query['platforms.name'] = platform;
    }

    // Get creators
    let creators = await Creator.find(query)
      .populate('user', 'name email')
      .select('-budgetProposals')
      .lean();

    // Filter by followers range
    if (minFollowers || maxFollowers) {
      creators = creators.filter(creator => {
        const totalFollowers = creator.platforms.reduce((sum, p) => sum + (p.followers || 0), 0);
        if (minFollowers && totalFollowers < parseInt(minFollowers)) return false;
        if (maxFollowers && totalFollowers > parseInt(maxFollowers)) return false;
        return true;
      });
    }

    // Sort creators
    if (sortBy === 'followers_high') {
      creators.sort((a, b) => {
        const aTotal = a.platforms.reduce((sum, p) => sum + (p.followers || 0), 0);
        const bTotal = b.platforms.reduce((sum, p) => sum + (p.followers || 0), 0);
        return bTotal - aTotal;
      });
    } else if (sortBy === 'followers_low') {
      creators.sort((a, b) => {
        const aTotal = a.platforms.reduce((sum, p) => sum + (p.followers || 0), 0);
        const bTotal = b.platforms.reduce((sum, p) => sum + (p.followers || 0), 0);
        return aTotal - bTotal;
      });
    } else if (sortBy === 'rating') {
      creators.sort((a, b) => b.rating - a.rating);
    }

    res.status(200).json({
      success: true,
      count: creators.length,
      data: creators
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get creator details with reach data
// @route   GET /api/brand-creator/creator/:id
// @access  Private (Brand only)
exports.getCreatorDetails = async (req, res) => {
  try {
    const creator = await Creator.findById(req.params.id)
      .populate('user', 'name email')
      .select('-budgetProposals');

    if (!creator) {
      return res.status(404).json({
        success: false,
        message: 'Creator not found'
      });
    }

    // Check if creator allows reach visibility
    if (!creator.reachVisibility.showToAllBrands) {
      return res.status(403).json({
        success: false,
        message: 'This creator has not shared their reach data'
      });
    }

    res.status(200).json({
      success: true,
      data: creator
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Send budget proposal to creator
// @route   POST /api/brand-creator/budget-proposal/:creatorId
// @access  Private (Brand only)
exports.sendBudgetProposal = async (req, res) => {
  try {
    const { amount, currency, campaignType, message } = req.body;
    const creatorId = req.params.creatorId;

    // Get brand profile
    const brand = await Brand.findOne({ user: req.user._id });
    if (!brand) {
      return res.status(404).json({
        success: false,
        message: 'Brand profile not found'
      });
    }

    // Get creator
    const creator = await Creator.findById(creatorId);
    if (!creator) {
      return res.status(404).json({
        success: false,
        message: 'Creator not found'
      });
    }

    // Add budget proposal
    creator.budgetProposals.push({
      brand: brand._id,
      amount,
      currency: currency || 'USD',
      campaignType,
      message,
      status: 'pending'
    });

    await creator.save();

    res.status(200).json({
      success: true,
      message: 'Budget proposal sent successfully',
      data: creator.budgetProposals[creator.budgetProposals.length - 1]
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get budget proposals for current brand
// @route   GET /api/brand-creator/my-proposals
// @access  Private (Brand only)
exports.getBrandProposals = async (req, res) => {
  try {
    const brand = await Brand.findOne({ user: req.user._id });
    if (!brand) {
      return res.status(404).json({
        success: false,
        message: 'Brand profile not found'
      });
    }

    // Find all creators with proposals from this brand
    const creators = await Creator.find({
      'budgetProposals.brand': brand._id
    }).populate('user', 'name email');

    // Extract only this brand's proposals
    const proposals = [];
    creators.forEach(creator => {
      creator.budgetProposals.forEach(proposal => {
        if (proposal.brand.toString() === brand._id.toString()) {
          proposals.push({
            ...proposal.toObject(),
            creator: {
              _id: creator._id,
              displayName: creator.displayName,
              platforms: creator.platforms
            }
          });
        }
      });
    });

    res.status(200).json({
      success: true,
      count: proposals.length,
      data: proposals
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get budget proposals for current creator
// @route   GET /api/brand-creator/creator-proposals
// @access  Private (Creator only)
exports.getCreatorProposals = async (req, res) => {
  try {
    const creator = await Creator.findOne({ user: req.user._id })
      .populate('budgetProposals.brand');

    if (!creator) {
      return res.status(404).json({
        success: false,
        message: 'Creator profile not found'
      });
    }

    res.status(200).json({
      success: true,
      count: creator.budgetProposals.length,
      data: creator.budgetProposals
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update budget proposal status
// @route   PUT /api/brand-creator/proposal/:proposalId/:status
// @access  Private (Creator only)
exports.updateProposalStatus = async (req, res) => {
  try {
    const { proposalId, status } = req.params;

    const creator = await Creator.findOne({ user: req.user._id });
    if (!creator) {
      return res.status(404).json({
        success: false,
        message: 'Creator profile not found'
      });
    }

    const proposal = creator.budgetProposals.id(proposalId);
    if (!proposal) {
      return res.status(404).json({
        success: false,
        message: 'Proposal not found'
      });
    }

    proposal.status = status;
    await creator.save();

    res.status(200).json({
      success: true,
      message: `Proposal ${status} successfully`,
      data: proposal
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Check if brand can message creator
// @route   GET /api/brand-creator/can-message/:creatorId
// @access  Private (Brand only)
exports.canMessageCreator = async (req, res) => {
  try {
    const creator = await Creator.findById(req.params.creatorId);
    
    if (!creator) {
      return res.status(404).json({
        success: false,
        message: 'Creator not found'
      });
    }

    res.status(200).json({
      success: true,
      canMessage: creator.reachVisibility.allowBrandMessaging
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all brands for creators to discover
// @route   GET /api/brand-creator/discover-brands
// @access  Private (Creator only)
exports.discoverBrands = async (req, res) => {
  try {
    const { category, search, sortBy } = req.query;

    // Build query
    let query = {};

    // Filter by category
    if (category) {
      query.category = category;
    }

    // Search by brand name
    if (search) {
      query.brandName = { $regex: search, $options: 'i' };
    }

    // Get brands
    let brands = await Brand.find(query)
      .populate('user', 'name email')
      .select('brandName category industry location website description')
      .lean();

    // Sort brands
    if (sortBy === 'newest') {
      brands.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    } else if (sortBy === 'name') {
      brands.sort((a, b) => a.brandName.localeCompare(b.brandName));
    }

    res.status(200).json({
      success: true,
      count: brands.length,
      data: brands
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get brand details for creators
// @route   GET /api/brand-creator/brand/:id
// @access  Private (Creator only)
exports.getBrandDetails = async (req, res) => {
  try {
    const brand = await Brand.findById(req.params.id)
      .populate('user', 'name email');

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: 'Brand not found'
      });
    }

    res.status(200).json({
      success: true,
      data: brand
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

module.exports = exports;

