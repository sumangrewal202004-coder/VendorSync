const express = require('express');
const router = express.Router();

const productController = require('../controllers/productController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// ✅ Only ADMIN can create product
router.post(
  '/',
  authMiddleware,
  roleMiddleware('admin'),
  productController.createProduct
);

router.get('/', authMiddleware, productController.getProducts);
router.get(
  '/low-stock',
  authMiddleware,
  productController.getLowStockProducts
);
router.put(
  '/:id',
  authMiddleware,
  roleMiddleware('admin'),
  productController.updateProduct
);
router.delete(
  '/:id',
  authMiddleware,
  roleMiddleware('admin'),
  productController.deleteProduct
);
module.exports = router;