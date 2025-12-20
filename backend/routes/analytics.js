const express = require('express');
const {
  getBrandDashboard,
  getCreatorDashboard,
  getCampaignAnalytics,
  getPlatformStats
} = require('../controllers/analyticsController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.get('/brand/dashboard', protect, authorize('brand'), getBrandDashboard);
router.get('/creator/dashboard', protect, authorize('creator'), getCreatorDashboard);
router.get('/campaign/:campaignId', protect, authorize('brand'), getCampaignAnalytics);
router.get('/platform', getPlatformStats);

module.exports = router;

