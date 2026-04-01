const express = require('express');
const router = express.Router();

const vendorController = require('../controllers/vendorController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Admin only — create vendor
router.post(
  '/',
  authMiddleware,
  roleMiddleware('admin'),
  vendorController.createVendor
);

// All logged in users — view vendors
router.get('/', authMiddleware, vendorController.getVendors);
router.get('/:id', authMiddleware, vendorController.getVendorById);

// Admin only — update & delete
router.put(
  '/:id',
  authMiddleware,
  roleMiddleware('admin'),
  vendorController.updateVendor
);

router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware('admin'),
  vendorController.deleteVendor
);

module.exports = router;