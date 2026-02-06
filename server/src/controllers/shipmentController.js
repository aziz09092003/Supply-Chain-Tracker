const blockchainService = require('../services/blockchainService');
const ipfsService = require('../services/ipfsService');

// Get all shipments (cached from events)
exports.getAllShipments = async (req, res, next) => {
  try {
    const { page = 1, limit = 20, status, sku } = req.query;
    
    // In production, query from database cache
    // For now, return empty array with instructions
    res.json({
      success: true,
      message: 'Query shipments from database or blockchain events',
      data: [],
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total: 0
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get shipment by ID
exports.getShipmentById = async (req, res, next) => {
  try {
    const { id } = req.params;
    const shipment = await blockchainService.getShipment(id);
    
    // Fetch IPFS metadata
    const metadata = await ipfsService.getFile(shipment.ipfsURI.replace('ipfs://', ''));
    
    res.json({
      success: true,
      data: {
        ...shipment,
        metadata
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get shipments by user
exports.getShipmentsByUser = async (req, res, next) => {
  try {
    const { address } = req.params;
    const shipments = await blockchainService.getShipmentsByUser(address);
    
    res.json({
      success: true,
      data: shipments
    });
  } catch (error) {
    next(error);
  }
};

// Get shipments by SKU
exports.getShipmentsBySKU = async (req, res, next) => {
  try {
    const { sku } = req.params;
    const shipments = await blockchainService.getShipmentsBySKU(sku);
    
    res.json({
      success: true,
      data: shipments
    });
  } catch (error) {
    next(error);
  }
};

// Create shipment (requires wallet signature)
exports.createShipment = async (req, res, next) => {
  try {
    const { sku, quantity, metadata, privateKey } = req.body;
    
    // Create metadata JSON and upload to IPFS
    const shipmentMetadata = ipfsService.createShipmentMetadata({
      sku,
      quantity,
      ...metadata
    });
    
    const ipfsResult = await ipfsService.uploadJSON(shipmentMetadata);
    const ipfsURI = `ipfs://${ipfsResult.hash}`;
    
    // This endpoint returns the IPFS URI
    // Actual blockchain transaction should be done from frontend with user's wallet
    res.json({
      success: true,
      message: 'Metadata uploaded to IPFS. Use frontend to create shipment on blockchain.',
      data: {
        ipfsURI,
        ipfsHash: ipfsResult.hash,
        ipfsURL: ipfsResult.url,
        metadata: shipmentMetadata
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update shipment status
exports.updateShipmentStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status, details } = req.body;
    
    // Create status update metadata
    const updateMetadata = ipfsService.createStatusUpdateMetadata({
      shipmentId: id,
      status,
      ...details
    });
    
    const ipfsResult = await ipfsService.uploadJSON(updateMetadata);
    const detailsURI = `ipfs://${ipfsResult.hash}`;
    
    res.json({
      success: true,
      message: 'Status update metadata uploaded. Use frontend to update on blockchain.',
      data: {
        detailsURI,
        ipfsHash: ipfsResult.hash,
        metadata: updateMetadata
      }
    });
  } catch (error) {
    next(error);
  }
};

// Transfer shipment
exports.transferShipment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { to } = req.body;
    
    res.json({
      success: true,
      message: 'Use frontend to transfer shipment on blockchain',
      data: {
        shipmentId: id,
        to
      }
    });
  } catch (error) {
    next(error);
  }
};

// Flag dispute
exports.flagDispute = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    res.json({
      success: true,
      message: 'Use frontend to flag dispute on blockchain',
      data: {
        shipmentId: id,
        reason
      }
    });
  } catch (error) {
    next(error);
  }
};

// Resolve dispute
exports.resolveDispute = async (req, res, next) => {
  try {
    const { id, disputeIndex } = req.params;
    
    res.json({
      success: true,
      message: 'Use frontend to resolve dispute on blockchain',
      data: {
        shipmentId: id,
        disputeIndex
      }
    });
  } catch (error) {
    next(error);
  }
};

// Recall shipment
exports.recallShipment = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { reason } = req.body;
    
    res.json({
      success: true,
      message: 'Use frontend to recall shipment on blockchain',
      data: {
        shipmentId: id,
        reason
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get shipment history
exports.getShipmentHistory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const historyURIs = await blockchainService.getShipmentHistory(id);
    
    // Fetch all history metadata from IPFS
    const history = await Promise.all(
      historyURIs.map(async (uri) => {
        const hash = uri.replace('ipfs://', '');
        const metadata = await ipfsService.getFile(hash);
        return { uri, metadata };
      })
    );
    
    res.json({
      success: true,
      data: history
    });
  } catch (error) {
    next(error);
  }
};
