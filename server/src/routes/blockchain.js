const express = require('express');
const router = express.Router();
const blockchainController = require('../controllers/blockchainController');

// Get contract info
router.get('/contract-info', blockchainController.getContractInfo);

// Get transaction status
router.get('/transaction/:hash', blockchainController.getTransactionStatus);

// Get gas estimate
router.post('/estimate-gas', blockchainController.estimateGas);

// Get network info
router.get('/network', blockchainController.getNetworkInfo);

// Verify contract
router.get('/verify/:address', blockchainController.verifyContract);

module.exports = router;
