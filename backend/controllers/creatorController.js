const Creator = require('../models/Creator');
const User = require('../models/User');

// @desc    Get all creators
// @route   GET /api/creators
// @access  Public
exports.getCreators = async (req, res) => {
  try {
    let query;

    // Copy req.query
    const reqQuery = { ...req.query };

    // Fields to exclude
    const removeFields = ['select', 'sort', 'page', 'limit'];
    removeFields.forEach(param => delete reqQuery[param]);

    // Create query string
    let queryStr = JSON.stringify(reqQuery);

    // Create operators ($gt, $gte, etc)
    queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);

    // Finding resource
    query = Creator.find(JSON.parse(queryStr)).populate({
      path: 'user',
      select: 'name email avatar'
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
      query = query.sort('-rating -totalFollowers');
    }

    // Pagination
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const startIndex = (page - 1) * limit;
    const endIndex = page * limit;
    const total = await Creator.countDocuments(JSON.parse(queryStr));

    query = query.skip(startIndex).limit(limit);

    // Executing query
    const creators = await query;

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
      count: creators.length,
      total,
      pagination,
      data: creators
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get single creator
// @route   GET /api/creators/:id
// @access  Public
exports.getCreator = async (req, res) => {
  try {
    const creator = await Creator.findById(req.params.id)
      .populate({
        path: 'user',
        select: 'name email avatar createdAt'
      });

    if (!creator) {
      return res.status(404).json({
        success: false,
        message: 'Creator not found'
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

// @desc    Update creator profile
// @route   PUT /api/creators/:id
// @access  Private (Creator only)
exports.updateCreator = async (req, res) => {
  try {
    let creator = await Creator.findById(req.params.id);

    if (!creator) {
      return res.status(404).json({
        success: false,
        message: 'Creator not found'
      });
    }

    // Make sure user is creator owner
    if (creator.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to update this profile'
      });
    }

    creator = await Creator.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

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

// @desc    Delete creator profile
// @route   DELETE /api/creators/:id
// @access  Private (Creator only)
exports.deleteCreator = async (req, res) => {
  try {
    const creator = await Creator.findById(req.params.id);

    if (!creator) {
      return res.status(404).json({
        success: false,
        message: 'Creator not found'
      });
    }

    // Make sure user is creator owner
    if (creator.user.toString() !== req.user.id) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized to delete this profile'
      });
    }

    await creator.deleteOne();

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

// @desc    Search creators
// @route   GET /api/creators/search
// @access  Public
exports.searchCreators = async (req, res) => {
  try {
    const { query, category, platform, minFollowers, maxFollowers, minEngagement, location } = req.query;

    let searchQuery = {};

    // Text search
    if (query) {
      searchQuery.$text = { $search: query };
    }

    // Category filter
    if (category) {
      searchQuery.category = { $in: category.split(',') };
    }

    // Platform filter
    if (platform) {
      searchQuery['platforms.name'] = { $in: platform.split(',') };
    }

    // Followers filter
    if (minFollowers || maxFollowers) {
      searchQuery['platforms.followers'] = {};
      if (minFollowers) searchQuery['platforms.followers'].$gte = parseInt(minFollowers);
      if (maxFollowers) searchQuery['platforms.followers'].$lte = parseInt(maxFollowers);
    }

    // Engagement rate filter
    if (minEngagement) {
      searchQuery['platforms.engagementRate'] = { $gte: parseFloat(minEngagement) };
    }

    // Location filter
    if (location) {
      searchQuery['location.country'] = location;
    }

    const creators = await Creator.find(searchQuery)
      .populate('user', 'name email avatar')
      .limit(50);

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

// @desc    Get my creator profile
// @route   GET /api/creators/me
// @access  Private (Creator only)
exports.getMyProfile = async (req, res) => {
  try {
    const creator = await Creator.findOne({ user: req.user.id })
      .populate('user', 'name email avatar');

    if (!creator) {
      return res.status(404).json({
        success: false,
        message: 'Creator profile not found'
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

