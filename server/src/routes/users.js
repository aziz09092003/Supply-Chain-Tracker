const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');

// Get user profile
router.get('/:address', userController.getUserProfile);

// Get user roles
router.get('/:address/roles', userController.getUserRoles);

// Get all users (admin only)
router.get('/', userController.getAllUsers);

// Register user
router.post('/register', userController.registerUser);

// Grant role
router.post('/:address/grant-role', userController.grantRole);

// Revoke role
router.post('/:address/revoke-role', userController.revokeRole);

// Deactivate user
router.post('/:address/deactivate', userController.deactivateUser);

// Activate user
router.post('/:address/activate', userController.activateUser);

module.exports = router;
