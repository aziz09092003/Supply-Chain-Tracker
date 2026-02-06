const express = require('express');
const router = express.Router();
const analyticsController = require('../controllers/analyticsController');

// Dashboard stats
router.get('/dashboard', analyticsController.getDashboardStats);

// Shipment statistics
router.get('/shipments/stats', analyticsController.getShipmentStats);

// Status distribution
router.get('/status-distribution', analyticsController.getStatusDistribution);

// Timeline data
router.get('/timeline', analyticsController.getTimelineData);

// Role-specific stats
router.get('/role/:role', analyticsController.getRoleStats);

// Export data
router.get('/export/:format', analyticsController.exportData);

module.exports = router;
