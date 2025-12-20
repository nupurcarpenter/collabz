const Campaign = require('../models/Campaign');
const Collaboration = require('../models/Collaboration');
const Creator = require('../models/Creator');
const Brand = require('../models/Brand');

// @desc    Get dashboard analytics for brand
// @route   GET /api/analytics/brand/dashboard
// @access  Private (Brand only)
exports.getBrandDashboard = async (req, res) => {
  try {
    const brand = await Brand.findOne({ user: req.user.id });

    if (!brand) {
      return res.status(404).json({
        success: false,
        message: 'Brand profile not found'
      });
    }

    // Get total campaigns
    const totalCampaigns = await Campaign.countDocuments({ brand: brand._id });
    const activeCampaigns = await Campaign.countDocuments({ brand: brand._id, status: 'active' });
    const completedCampaigns = await Campaign.countDocuments({ brand: brand._id, status: 'completed' });

    // Get collaborations stats
    const totalCollaborations = await Collaboration.countDocuments({ brand: brand._id });
    const pendingCollaborations = await Collaboration.countDocuments({ brand: brand._id, status: 'pending' });
    const activeCollaborations = await Collaboration.countDocuments({ brand: brand._id, status: 'in-progress' });
    const completedCollaborations = await Collaboration.countDocuments({ brand: brand._id, status: 'completed' });

    // Get budget spent
    const budgetData = await Collaboration.aggregate([
      { $match: { brand: brand._id, status: 'completed' } },
      {
        $group: {
          _id: null,
          totalSpent: { $sum: '$finalBudget.amount' }
        }
      }
    ]);

    const totalSpent = budgetData.length > 0 ? budgetData[0].totalSpent : 0;

    // Recent collaborations
    const recentCollaborations = await Collaboration.find({ brand: brand._id })
      .sort('-createdAt')
      .limit(5)
      .populate('creator', 'displayName platforms')
      .populate('campaign', 'title');

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalCampaigns,
          activeCampaigns,
          completedCampaigns,
          totalCollaborations,
          pendingCollaborations,
          activeCollaborations,
          completedCollaborations,
          totalSpent,
          averageRating: brand.rating,
          reviewCount: brand.reviewCount
        },
        recentCollaborations
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get dashboard analytics for creator
// @route   GET /api/analytics/creator/dashboard
// @access  Private (Creator only)
exports.getCreatorDashboard = async (req, res) => {
  try {
    const creator = await Creator.findOne({ user: req.user.id });

    if (!creator) {
      return res.status(404).json({
        success: false,
        message: 'Creator profile not found'
      });
    }

    // Get collaborations stats
    const totalApplications = await Collaboration.countDocuments({ creator: creator._id });
    const pendingApplications = await Collaboration.countDocuments({ creator: creator._id, status: 'pending' });
    const activeCollaborations = await Collaboration.countDocuments({ creator: creator._id, status: 'in-progress' });
    const completedCollaborations = await Collaboration.countDocuments({ creator: creator._id, status: 'completed' });

    // Get earnings
    const earningsData = await Collaboration.aggregate([
      { $match: { creator: creator._id, status: 'completed', 'payment.status': 'completed' } },
      {
        $group: {
          _id: null,
          totalEarnings: { $sum: '$finalBudget.amount' }
        }
      }
    ]);

    const totalEarnings = earningsData.length > 0 ? earningsData[0].totalEarnings : 0;

    // Pending earnings
    const pendingEarningsData = await Collaboration.aggregate([
      { $match: { creator: creator._id, status: 'in-progress' } },
      {
        $group: {
          _id: null,
          pendingEarnings: { $sum: '$finalBudget.amount' }
        }
      }
    ]);

    const pendingEarnings = pendingEarningsData.length > 0 ? pendingEarningsData[0].pendingEarnings : 0;

    // Recent collaborations
    const recentCollaborations = await Collaboration.find({ creator: creator._id })
      .sort('-createdAt')
      .limit(5)
      .populate('brand', 'brandName logo')
      .populate('campaign', 'title');

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalApplications,
          pendingApplications,
          activeCollaborations,
          completedCollaborations,
          totalEarnings,
          pendingEarnings,
          averageRating: creator.rating,
          reviewCount: creator.reviewCount,
          totalFollowers: creator.totalFollowers,
          profileViews: 0 // TODO: Implement profile views tracking
        },
        recentCollaborations
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get campaign analytics
// @route   GET /api/analytics/campaign/:campaignId
// @access  Private (Brand only)
exports.getCampaignAnalytics = async (req, res) => {
  try {
    const campaign = await Campaign.findById(req.params.campaignId);

    if (!campaign) {
      return res.status(404).json({
        success: false,
        message: 'Campaign not found'
      });
    }

    const brand = await Brand.findOne({ user: req.user.id });

    if (campaign.brand.toString() !== brand._id.toString()) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized'
      });
    }

    // Get collaboration stats
    const collaborations = await Collaboration.find({ campaign: campaign._id });
    
    const stats = {
      totalApplications: collaborations.length,
      pendingApplications: collaborations.filter(c => c.status === 'pending').length,
      acceptedApplications: collaborations.filter(c => c.status === 'accepted').length,
      rejectedApplications: collaborations.filter(c => c.status === 'rejected').length,
      inProgress: collaborations.filter(c => c.status === 'in-progress').length,
      completed: collaborations.filter(c => c.status === 'completed').length
    };

    // Get total reach/engagement from deliverables
    let totalReach = 0;
    let totalEngagement = 0;

    collaborations.forEach(collab => {
      collab.deliverables.forEach(deliverable => {
        if (deliverable.metrics) {
          totalReach += deliverable.metrics.reach || 0;
          totalEngagement += deliverable.metrics.engagement || 0;
        }
      });
    });

    res.status(200).json({
      success: true,
      data: {
        campaign,
        stats,
        performance: {
          totalReach,
          totalEngagement,
          averageEngagement: collaborations.length > 0 ? totalEngagement / collaborations.length : 0
        },
        collaborations
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get platform statistics
// @route   GET /api/analytics/platform
// @access  Public
exports.getPlatformStats = async (req, res) => {
  try {
    const totalCreators = await Creator.countDocuments();
    const totalBrands = await Brand.countDocuments();
    const totalCampaigns = await Campaign.countDocuments();
    const activeCampaigns = await Campaign.countDocuments({ status: 'active' });
    const totalCollaborations = await Collaboration.countDocuments();
    const completedCollaborations = await Collaboration.countDocuments({ status: 'completed' });

    // Category breakdown
    const categoryStats = await Creator.aggregate([
      { $unwind: '$category' },
      { $group: { _id: '$category', count: { $sum: 1 } } },
      { $sort: { count: -1 } }
    ]);

    res.status(200).json({
      success: true,
      data: {
        overview: {
          totalCreators,
          totalBrands,
          totalCampaigns,
          activeCampaigns,
          totalCollaborations,
          completedCollaborations
        },
        categoryStats
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message
    });
  }
};

