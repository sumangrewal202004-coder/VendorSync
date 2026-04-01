const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const authMiddleware = require('../middleware/authMiddleware');
const roleMiddleware = require('../middleware/roleMiddleware');

// Public routes
router.post('/register', authController.register);
router.post('/login', authController.login);

// Admin only routes
router.post(
  '/create-manager',
  authMiddleware,
  roleMiddleware('admin'),
  authController.createManager
);

router.get(
  '/users',
  authMiddleware,
  roleMiddleware('admin'),
  authController.getAllUsers
);

router.delete(
  '/users/:id',
  authMiddleware,
  roleMiddleware('admin'),
  authController.deleteUser
);

module.exports = router;