const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

// Load contract ABIs
const TrustChainCoreABI = require('../../../contracts/artifacts/contracts/TrustChainCore.sol/TrustChainCore.json').abi;
const RolesManagerABI = require('../../../contracts/artifacts/contracts/RolesManager.sol/RolesManager.json').abi;

class BlockchainService {
  constructor() {
    this.provider = new ethers.JsonRpcProvider(process.env.POLYGON_RPC_URL);
    this.loadContracts();
  }

  loadContracts() {
    try {
      const deploymentPath = path.join(__dirname, '../../../contracts/deployments/localhost.json');
      const deployment = JSON.parse(fs.readFileSync(deploymentPath, 'utf8'));
      
      this.contractAddresses = {
        trustChainCore: deployment.contracts.TrustChainCore,
        rolesManager: deployment.contracts.RolesManager
      };

      // Create contract instances (read-only)
      this.trustChainCore = new ethers.Contract(
        this.contractAddresses.trustChainCore,
        TrustChainCoreABI,
        this.provider
      );

      this.rolesManager = new ethers.Contract(
        this.contractAddresses.rolesManager,
        RolesManagerABI,
        this.provider
      );
    } catch (error) {
      console.error('Error loading contracts:', error);
    }
  }

  // Get contract instance with signer
  getContractWithSigner(contractName, privateKey) {
    const wallet = new ethers.Wallet(privateKey, this.provider);
    
    if (contractName === 'trustChainCore') {
      return new ethers.Contract(
        this.contractAddresses.trustChainCore,
        TrustChainCoreABI,
        wallet
      );
    } else if (contractName === 'rolesManager') {
      return new ethers.Contract(
        this.contractAddresses.rolesManager,
        RolesManagerABI,
        wallet
      );
    }
  }

  // Get shipment from blockchain
  async getShipment(shipmentId) {
    try {
      const shipment = await this.trustChainCore.getShipment(shipmentId);
      return this.formatShipment(shipment);
    } catch (error) {
      throw new Error(`Failed to get shipment: ${error.message}`);
    }
  }

  // Get shipments by user
  async getShipmentsByUser(userAddress) {
    try {
      const shipmentIds = await this.trustChainCore.getShipmentsByUser(userAddress);
      const shipments = await Promise.all(
        shipmentIds.map(id => this.getShipment(id))
      );
      return shipments;
    } catch (error) {
      throw new Error(`Failed to get user shipments: ${error.message}`);
    }
  }

  // Get shipments by SKU
  async getShipmentsBySKU(sku) {
    try {
      const shipmentIds = await this.trustChainCore.getShipmentsBySKU(sku);
      const shipments = await Promise.all(
        shipmentIds.map(id => this.getShipment(id))
      );
      return shipments;
    } catch (error) {
      throw new Error(`Failed to get SKU shipments: ${error.message}`);
    }
  }

  // Get shipment history
  async getShipmentHistory(shipmentId) {
    try {
      const historyURIs = await this.trustChainCore.getFullHistory(shipmentId);
      return historyURIs;
    } catch (error) {
      throw new Error(`Failed to get shipment history: ${error.message}`);
    }
  }

  // Get disputes
  async getDisputes(shipmentId) {
    try {
      const disputes = await this.trustChainCore.getDisputes(shipmentId);
      return disputes.map(d => ({
        flaggedBy: d.flaggedBy,
        reason: d.reason,
        timestamp: Number(d.timestamp),
        resolved: d.resolved
      }));
    } catch (error) {
      throw new Error(`Failed to get disputes: ${error.message}`);
    }
  }

  // Get user profile
  async getUserProfile(address) {
    try {
      const profile = await this.rolesManager.getUserProfile(address);
      return {
        userAddress: profile.userAddress,
        name: profile.name,
        email: profile.email,
        organizationName: profile.organizationName,
        roles: profile.roles,
        isActive: profile.isActive,
        registeredAt: Number(profile.registeredAt)
      };
    } catch (error) {
      throw new Error(`Failed to get user profile: ${error.message}`);
    }
  }

  // Get user roles
  async getUserRoles(address) {
    try {
      const roles = await this.rolesManager.getUserRoles(address);
      const roleNames = await Promise.all(
        roles.map(role => this.rolesManager.getRoleName(role))
      );
      return roleNames;
    } catch (error) {
      throw new Error(`Failed to get user roles: ${error.message}`);
    }
  }

  // Get transaction receipt
  async getTransactionReceipt(txHash) {
    try {
      return await this.provider.getTransactionReceipt(txHash);
    } catch (error) {
      throw new Error(`Failed to get transaction receipt: ${error.message}`);
    }
  }

  // Get gas price
  async getGasPrice() {
    try {
      const feeData = await this.provider.getFeeData();
      return {
        gasPrice: feeData.gasPrice?.toString(),
        maxFeePerGas: feeData.maxFeePerGas?.toString(),
        maxPriorityFeePerGas: feeData.maxPriorityFeePerGas?.toString()
      };
    } catch (error) {
      throw new Error(`Failed to get gas price: ${error.message}`);
    }
  }

  // Format shipment data
  formatShipment(shipment) {
    return {
      id: Number(shipment.id),
      sku: shipment.sku,
      quantity: Number(shipment.quantity),
      currentOwner: shipment.currentOwner,
      status: Number(shipment.status),
      statusText: this.getStatusText(Number(shipment.status)),
      ipfsURI: shipment.ipfsURI,
      historyURIs: shipment.historyURIs || [],
      createdAt: Number(shipment.createdAt),
      updatedAt: Number(shipment.updatedAt),
      isRecalled: shipment.isRecalled
    };
  }

  // Get status text
  getStatusText(status) {
    const statuses = ['Created', 'Stored', 'InTransit', 'Delivered', 'OnSale', 'Sold', 'Recalled'];
    return statuses[status] || 'Unknown';
  }

  // Get network info
  async getNetworkInfo() {
    try {
      const network = await this.provider.getNetwork();
      const blockNumber = await this.provider.getBlockNumber();
      
      return {
        chainId: Number(network.chainId),
        name: network.name,
        blockNumber: blockNumber
      };
    } catch (error) {
      throw new Error(`Failed to get network info: ${error.message}`);
    }
  }
}

module.exports = new BlockchainService();
