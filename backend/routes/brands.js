const express = require('express');
const {
  getBrands,
  getBrand,
  updateBrand,
  deleteBrand,
  getMyProfile
} = require('../controllers/brandController');

const router = express.Router();

const { protect, authorize } = require('../middleware/auth');

router.get('/', getBrands);
router.get('/me', protect, authorize('brand'), getMyProfile);
router.get('/:id', getBrand);
router.put('/:id', protect, authorize('brand'), updateBrand);
router.delete('/:id', protect, authorize('brand'), deleteBrand);

module.exports = router;

