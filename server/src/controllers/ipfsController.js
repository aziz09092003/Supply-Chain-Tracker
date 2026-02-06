const ipfsService = require('../services/ipfsService');

// Upload file to IPFS
exports.uploadFile = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'No file uploaded'
      });
    }

    const result = await ipfsService.uploadFile(
      req.file.buffer,
      req.file.originalname
    );

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// Upload JSON to IPFS
exports.uploadJSON = async (req, res, next) => {
  try {
    const jsonData = req.body;
    const result = await ipfsService.uploadJSON(jsonData);

    res.json({
      success: true,
      data: result
    });
  } catch (error) {
    next(error);
  }
};

// Upload multiple files to IPFS
exports.uploadBatch = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({
        success: false,
        error: 'No files uploaded'
      });
    }

    const uploadPromises = req.files.map(file =>
      ipfsService.uploadFile(file.buffer, file.originalname)
    );

    const results = await Promise.all(uploadPromises);

    res.json({
      success: true,
      data: results
    });
  } catch (error) {
    next(error);
  }
};

// Get file from IPFS
exports.getFile = async (req, res, next) => {
  try {
    const { hash } = req.params;
    const file = await ipfsService.getFile(hash);

    res.json({
      success: true,
      data: file
    });
  } catch (error) {
    next(error);
  }
};
