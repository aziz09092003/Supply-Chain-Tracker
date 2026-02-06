const express = require('express');
const router = express.Router();
const shipmentController = require('../controllers/shipmentController');
const { validateShipmentCreation } = require('../middleware/validation');

// Get all shipments
router.get('/', shipmentController.getAllShipments);

// Get shipment by ID
router.get('/:id', shipmentController.getShipmentById);

// Get shipments by user
router.get('/user/:address', shipmentController.getShipmentsByUser);

// Get shipments by SKU
router.get('/sku/:sku', shipmentController.getShipmentsBySKU);

// Create shipment
router.post('/', validateShipmentCreation, shipmentController.createShipment);

// Update shipment status
router.patch('/:id/status', shipmentController.updateShipmentStatus);

// Transfer shipment
router.post('/:id/transfer', shipmentController.transferShipment);

// Flag dispute
router.post('/:id/dispute', shipmentController.flagDispute);

// Resolve dispute
router.patch('/:id/dispute/:disputeIndex', shipmentController.resolveDispute);

// Recall shipment
router.post('/:id/recall', shipmentController.recallShipment);

// Get shipment history
router.get('/:id/history', shipmentController.getShipmentHistory);

module.exports = router;
