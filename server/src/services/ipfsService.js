// const { create } = require('ipfs-http-client');
const axios = require('axios');
const FormData = require('form-data');

class IPFSService {
  constructor() {
    // Use Pinata API directly instead of IPFS client
    this.pinataApiKey = process.env.PINATA_API_KEY || 'your_pinata_api_key';
    this.pinataSecretKey = process.env.PINATA_SECRET_KEY || 'your_pinata_secret';
    this.pinataBaseURL = 'https://api.pinata.cloud';
    this.gatewayURL = process.env.IPFS_GATEWAY || 'https://gateway.pinata.cloud/ipfs/';
  }

  // Upload file to IPFS via Pinata
  async uploadFile(fileBuffer, fileName) {
    try {
      const FormData = require('form-data');
      const formData = new FormData();
      formData.append('file', fileBuffer, fileName);

      const metadata = JSON.stringify({
        name: fileName,
        keyvalues: {
          uploadedBy: 'TrustChain',
          timestamp: new Date().toISOString()
        }
      });
      formData.append('pinataMetadata', metadata);

      const options = JSON.stringify({
        cidVersion: 1
      });
      formData.append('pinataOptions', options);

      const response = await axios.post(
        `${this.pinataBaseURL}/pinning/pinFileToIPFS`,
        formData,
        {
          maxBodyLength: 'Infinity',
          headers: {
            'Content-Type': `multipart/form-data; boundary=${formData._boundary}`,
            pinata_api_key: this.pinataApiKey,
            pinata_secret_api_key: this.pinataSecretKey
          }
        }
      );

      return {
        hash: response.data.IpfsHash,
        url: `${this.gatewayURL}${response.data.IpfsHash}`,
        size: response.data.PinSize
      };
    } catch (error) {
      console.error('IPFS upload error:', error);
      throw new Error(`Failed to upload to IPFS: ${error.message}`);
    }
  }

  // Upload JSON metadata to IPFS
  async uploadJSON(jsonData) {
    try {
      const response = await axios.post(
        `${this.pinataBaseURL}/pinning/pinJSONToIPFS`,
        jsonData,
        {
          headers: {
            'Content-Type': 'application/json',
            pinata_api_key: this.pinataApiKey,
            pinata_secret_api_key: this.pinataSecretKey
          }
        }
      );

      return {
        hash: response.data.IpfsHash,
        url: `${this.gatewayURL}${response.data.IpfsHash}`,
        size: response.data.PinSize
      };
    } catch (error) {
      console.error('IPFS JSON upload error:', error);
      throw new Error(`Failed to upload JSON to IPFS: ${error.message}`);
    }
  }

  // Retrieve file from IPFS
  async getFile(hash) {
    try {
      const url = `${this.gatewayURL}${hash}`;
      const response = await axios.get(url);
      return response.data;
    } catch (error) {
      console.error('IPFS retrieval error:', error);
      throw new Error(`Failed to retrieve from IPFS: ${error.message}`);
    }
  }

  // Pin existing hash to Pinata
  async pinByHash(hash) {
    try {
      const response = await axios.post(
        `${this.pinataBaseURL}/pinning/pinByHash`,
        {
          hashToPin: hash,
          pinataMetadata: {
            name: `TrustChain-${hash}`,
            keyvalues: {
              app: 'TrustChain',
              timestamp: new Date().toISOString()
            }
          }
        },
        {
          headers: {
            'Content-Type': 'application/json',
            pinata_api_key: this.pinataApiKey,
            pinata_secret_api_key: this.pinataSecretKey
          }
        }
      );

      return response.data;
    } catch (error) {
      console.error('IPFS pin error:', error);
      throw new Error(`Failed to pin IPFS hash: ${error.message}`);
    }
  }

  // Unpin file from Pinata
  async unpin(hash) {
    try {
      await axios.delete(
        `${this.pinataBaseURL}/pinning/unpin/${hash}`,
        {
          headers: {
            pinata_api_key: this.pinataApiKey,
            pinata_secret_api_key: this.pinataSecretKey
          }
        }
      );

      return { success: true, hash };
    } catch (error) {
      console.error('IPFS unpin error:', error);
      throw new Error(`Failed to unpin from IPFS: ${error.message}`);
    }
  }

  // List pinned files
  async listPinned() {
    try {
      const response = await axios.get(
        `${this.pinataBaseURL}/data/pinList?status=pinned`,
        {
          headers: {
            pinata_api_key: this.pinataApiKey,
            pinata_secret_api_key: this.pinataSecretKey
          }
        }
      );

      return response.data.rows;
    } catch (error) {
      console.error('IPFS list error:', error);
      throw new Error(`Failed to list pinned files: ${error.message}`);
    }
  }

  // Create shipment metadata JSON
  createShipmentMetadata(data) {
    return {
      name: data.name || 'TrustChain Shipment',
      description: data.description || '',
      sku: data.sku,
      quantity: data.quantity,
      manufacturer: data.manufacturer || '',
      manufactureDate: data.manufactureDate || new Date().toISOString(),
      expiryDate: data.expiryDate || null,
      batchNumber: data.batchNumber || '',
      attributes: data.attributes || [],
      documents: data.documents || [],
      location: data.location || null,
      temperature: data.temperature || null,
      humidity: data.humidity || null,
      timestamp: new Date().toISOString()
    };
  }

  // Create status update metadata
  createStatusUpdateMetadata(data) {
    return {
      shipmentId: data.shipmentId,
      status: data.status,
      updatedBy: data.updatedBy,
      location: data.location || null,
      gpsCoordinates: data.gpsCoordinates || null,
      notes: data.notes || '',
      images: data.images || [],
      timestamp: new Date().toISOString()
    };
  }
}

module.exports = new IPFSService();
