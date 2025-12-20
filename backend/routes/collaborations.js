const express = require('express');
const {
  applyToCampaign,
  getCampaignCollaborations,
  getMyCollaborations,
  getMyBrandCollaborations,
  updateCollaborationStatus,
  getCollaboration,
  addMessage,
  submitDeliverable
} = require('../controllers/collaborationController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.post('/apply/:campaignId', protect, authorize('creator'), applyToCampaign);
router.get('/my', protect, authorize('creator'), getMyCollaborations);
router.get('/brand/my', protect, authorize('brand'), getMyBrandCollaborations);
router.get('/campaign/:campaignId', protect, authorize('brand'), getCampaignCollaborations);
router.get('/:id', protect, getCollaboration);
router.put('/:id/status', protect, authorize('brand'), updateCollaborationStatus);
router.post('/:id/messages', protect, addMessage);
router.post('/:id/deliverables', protect, authorize('creator'), submitDeliverable);

module.exports = router;

