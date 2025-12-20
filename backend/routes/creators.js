const express = require('express');
const {
  getCreators,
  getCreator,
  updateCreator,
  deleteCreator,
  searchCreators,
  getMyProfile
} = require('../controllers/creatorController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.get('/', getCreators);
router.get('/search', searchCreators);
router.get('/me', protect, authorize('creator'), getMyProfile);
router.get('/:id', getCreator);
router.put('/:id', protect, authorize('creator'), updateCreator);
router.delete('/:id', protect, authorize('creator'), deleteCreator);

module.exports = router;

