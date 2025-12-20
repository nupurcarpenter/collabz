const express = require('express');
const router = express.Router();
const {
  discoverCreators,
  getCreatorDetails,
  sendBudgetProposal,
  getBrandProposals,
  getCreatorProposals,
  updateProposalStatus,
  canMessageCreator,
  discoverBrands,
  getBrandDetails
} = require('../controllers/brandCreatorController');
const { protect, authorize } = require('../middleware/auth');

// Brand routes
router.get('/discover', protect, authorize('brand'), discoverCreators);
router.get('/creator/:id', protect, authorize('brand'), getCreatorDetails);
router.post('/budget-proposal/:creatorId', protect, authorize('brand'), sendBudgetProposal);
router.get('/my-proposals', protect, authorize('brand'), getBrandProposals);
router.get('/can-message/:creatorId', protect, authorize('brand'), canMessageCreator);

// Creator routes
router.get('/creator-proposals', protect, authorize('creator'), getCreatorProposals);
router.put('/proposal/:proposalId/:status', protect, authorize('creator'), updateProposalStatus);
router.get('/discover-brands', protect, authorize('creator'), discoverBrands);
router.get('/brand/:id', protect, authorize('creator'), getBrandDetails);

module.exports = router;

