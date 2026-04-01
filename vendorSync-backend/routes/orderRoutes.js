const express = require('express');
const router = express.Router();

const orderController = require('../controllers/orderController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Manager creates a purchase order
router.post(
  '/',
  authMiddleware,
  roleMiddleware('manager'),
  orderController.createOrder
);

// Admin & Manager see all orders
router.get(
  '/',
  authMiddleware,
  orderController.getAllOrders
);

// Vendor sees only their own orders
router.get(
  '/my-orders',
  authMiddleware,
  roleMiddleware('vendor'),
  orderController.getVendorOrders
);

// Anyone logged in can see a single order detail
router.get(
  '/:id',
  authMiddleware,
  orderController.getOrderById
);

// Vendor & Manager can update status
router.patch(
  '/:id/status',
  authMiddleware,
  orderController.updateOrderStatus
);

module.exports = router;