const express = require('express');
const router = express.Router();

const stockController = require('../controllers/stockController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// All logged in users see full movement history
router.get('/', authMiddleware, stockController.getStockMovements);

// Movements for a specific product
router.get('/:productId', authMiddleware, stockController.getProductMovements);

// Manager manually records stock going out to a site
router.post(
  '/out',
  authMiddleware,
  roleMiddleware('manager'),
  stockController.manualStockOut
);

module.exports = router;