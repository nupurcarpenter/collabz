const express = require('express');
const {
  getCampaigns,
  getCampaign,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  getCampaignsByBrand,
  getMyCampaigns
} = require('../controllers/campaignController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.get('/', getCampaigns);
router.get('/my', protect, authorize('brand'), getMyCampaigns);
router.get('/brand/:brandId', getCampaignsByBrand);
router.get('/:id', getCampaign);
router.post('/', protect, authorize('brand'), createCampaign);
router.put('/:id', protect, authorize('brand'), updateCampaign);
router.delete('/:id', protect, authorize('brand'), deleteCampaign);

module.exports = router;

