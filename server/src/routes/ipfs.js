const express = require('express');
const router = express.Router();
const ipfsController = require('../controllers/ipfsController');
const multer = require('multer');

// Configure multer for file uploads
const storage = multer.memoryStorage();
const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    // Accept images, PDFs, and JSON files
    const allowedTypes = /jpeg|jpg|png|pdf|json/;
    const mimetype = allowedTypes.test(file.mimetype);
    
    if (mimetype) {
      return cb(null, true);
    }
    cb(new Error('Invalid file type. Only JPEG, PNG, PDF, and JSON are allowed.'));
  }
});

// Upload file to IPFS
router.post('/upload', upload.single('file'), ipfsController.uploadFile);

// Upload JSON metadata to IPFS
router.post('/upload-json', ipfsController.uploadJSON);

// Upload multiple files to IPFS
router.post('/upload-batch', upload.array('files', 10), ipfsController.uploadBatch);

// Retrieve file from IPFS
router.get('/:hash', ipfsController.getFile);

module.exports = router;
