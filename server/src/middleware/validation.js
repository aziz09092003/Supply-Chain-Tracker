// Validation middleware for shipment creation
exports.validateShipmentCreation = (req, res, next) => {
  const { sku, quantity, metadata } = req.body;
  
  if (!sku || typeof sku !== 'string' || sku.trim().length === 0) {
    return res.status(400).json({
      success: false,
      error: 'SKU is required and must be a non-empty string'
    });
  }
  
  if (!quantity || typeof quantity !== 'number' || quantity <= 0) {
    return res.status(400).json({
      success: false,
      error: 'Quantity is required and must be a positive number'
    });
  }
  
  if (!metadata || typeof metadata !== 'object') {
    return res.status(400).json({
      success: false,
      error: 'Metadata is required and must be an object'
    });
  }
  
  next();
};

// Validation middleware for address
exports.validateAddress = (req, res, next) => {
  const { address } = req.params;
  
  if (!address || !/^0x[a-fA-F0-9]{40}$/.test(address)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid Ethereum address'
    });
  }
  
  next();
};

// Validation middleware for shipment ID
exports.validateShipmentId = (req, res, next) => {
  const { id } = req.params;
  
  if (!id || isNaN(parseInt(id))) {
    return res.status(400).json({
      success: false,
      error: 'Invalid shipment ID'
    });
  }
  
  next();
};
