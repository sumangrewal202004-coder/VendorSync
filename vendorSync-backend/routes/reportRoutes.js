const express = require('express');
const router = express.Router();

const reportController = require('../controllers/reportController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Admin & Manager only
router.get(
  '/stock',
  authMiddleware,
  roleMiddleware('admin'),
  reportController.stockSummary
);

router.get(
  '/vendors',
  authMiddleware,
  roleMiddleware('admin'),
  reportController.vendorOrderReport
);

router.get(
  '/orders',
  authMiddleware,
  roleMiddleware('admin'),
  reportController.orderHistory
);

module.exports = router;