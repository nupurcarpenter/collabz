const Campaign = require('../models/Campaign');
const Brand = require('../models/Brand');

// @desc    Get all campaigns
// @route   GET /api/campaigns
// @access  Public
exports.getCampaigns = async (req, res) => {
  try {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];
    removeFields.forEach(param => delete reqQuery[param]);

    // Only show active campaigns for public access
    if (!req.user) {
      reqQuery.status = 'active';
      reqQuery.visibility = 'public';
    }

    // Create query string
    let queryStr = JSON.stringify(reqQuery);
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Finding resource
    query = Campaign.find(JSON.parse(queryStr)).populate({
      path: 'brand',
      select: 'brandName logo category'
    });

    // Select Fields
    if (req.query.select) {
      const fields = req.query.select.split(',').join(' ');
      query = query.select(fields);
    }

    // Sort
    if (req.query.sort) {
      const sortBy = req.query.sort.split(',').join(' ');
      query = query.sort(sortBy);
    } else {
      query = query.sort('-createdAt');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Campaign.countDocuments(JSON.parse(queryStr));

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const campaigns = await query;

    // Pagination result
    const pagination = {};

    if (endIndex < total) {
      pagination.next = {
        page: page + 1,
        limit
      };
    }

    if (startIndex > 0) {
      pagination.prev = {
        page: page - 1,
        limit
      };
    }

    res.status(200).json({
      success: true,
      count: campaigns.length,
      total,
      pagination,
      data: campaigns
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single campaign
// @route   GET /api/campaigns/:id
// @access  Public
exports.getCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id).populate({
      path: 'brand',
      select: 'brandName logo description website'
    });

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    res.status(200).json({
      success: true,
      data: campaign
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create new campaign
// @route   POST /api/campaigns
// @access  Private (Brand only)
exports.createCampaign = async (req, res) => {
  try {
    // Get brand profile
    const brand = await Brand.findOne({ user: req.user.id });

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: 'Brand profile not found'
      });
    }

    // Add brand to req.body
    req.body.brand = brand._id;

    const campaign = await Campaign.create(req.body);

    // Update brand's total campaigns
    brand.totalCampaigns += 1;
    if (campaign.status === 'active') {
      brand.activeCampaigns += 1;
    }
    await brand.save();

    res.status(201).json({
      success: true,
      data: campaign
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update campaign
// @route   PUT /api/campaigns/:id
// @access  Private (Brand only)
exports.updateCampaign = async (req, res) => {
  try {
    let campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    // Get brand profile
    const brand = await Brand.findOne({ user: req.user.id });

    // Make sure user is campaign owner
    if (campaign.brand.toString() !== brand._id.toString()) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this campaign'
      });
    }

    const oldStatus = campaign.status;

    campaign = await Campaign.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    // Update brand's active campaigns count
    if (oldStatus !== campaign.status) {
      if (campaign.status === 'active' && oldStatus !== 'active') {
        brand.activeCampaigns += 1;
      } else if (oldStatus === 'active' && campaign.status !== 'active') {
        brand.activeCampaigns -= 1;
      }
      await brand.save();
    }

    res.status(200).json({
      success: true,
      data: campaign
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete campaign
// @route   DELETE /api/campaigns/:id
// @access  Private (Brand only)
exports.deleteCampaign = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.id);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    // Get brand profile
    const brand = await Brand.findOne({ user: req.user.id });

    // Make sure user is campaign owner
    if (campaign.brand.toString() !== brand._id.toString()) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to delete this campaign'
      });
    }

    await campaign.deleteOne();

    // Update brand's campaigns count
    brand.totalCampaigns -= 1;
    if (campaign.status === 'active') {
      brand.activeCampaigns -= 1;
    }
    await brand.save();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get campaigns by brand
// @route   GET /api/campaigns/brand/:brandId
// @access  Public
exports.getCampaignsByBrand = async (req, res) => {
  try {
    const campaigns = await Campaign.find({ brand: req.params.brandId });

    res.status(200).json({
      success: true,
      count: campaigns.length,
      data: campaigns
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get my campaigns
// @route   GET /api/campaigns/my
// @access  Private (Brand only)
exports.getMyCampaigns = async (req, res) => {
  try {
    const brand = await Brand.findOne({ user: req.user.id });

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: 'Brand profile not found'
      });
    }

    const campaigns = await Campaign.find({ brand: brand._id });

    res.status(200).json({
      success: true,
      count: campaigns.length,
      data: campaigns
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

