import React, { createContext, useContext, useState, useCallback } from 'react';
import { useAuth } from './AuthContext';
import axios from 'axios';
import { ethers } from 'ethers';

const ShipmentContext = createContext();

export const useShipment = () => {
  const context = useContext(ShipmentContext);
  if (!context) {
    throw new Error('useShipment must be used within ShipmentProvider');
  }
  return context;
};

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export const ShipmentProvider = ({ children }) => {
  const { contracts, getContractWithSigner } = useAuth();
  const [shipments, setShipments] = useState([]);
  const [loading, setLoading] = useState(false);

  // Create shipment
  const createShipment = useCallback(async (shipmentData) => {
    setLoading(true);
    try {
      // Upload metadata to IPFS via backend
      const metadataResponse = await axios.post(`${API_URL}/ipfs/upload-json`, {
        sku: shipmentData.sku,
        quantity: shipmentData.quantity,
        ...shipmentData.metadata
      });

      const ipfsURI = metadataResponse.data.data.ipfsURI;

      // Create shipment on blockchain
      const contract = await getContractWithSigner('trustChainCore');
      const tx = await contract.createShipment(
        shipmentData.sku,
        shipmentData.quantity,
        ipfsURI
      );

      const receipt = await tx.wait();
      
      // Extract shipment ID from event
      const event = receipt.logs.find(log => {
        try {
          return contract.interface.parseLog(log).name === 'ShipmentCreated';
        } catch {
          return false;
        }
      });

      const parsedEvent = contract.interface.parseLog(event);
      const shipmentId = parsedEvent.args.shipmentId;

      setLoading(false);
      return { success: true, shipmentId: Number(shipmentId), transactionHash: receipt.hash };
    } catch (error) {
      setLoading(false);
      throw error;
    }
  }, [contracts, getContractWithSigner]);

  // Update shipment status
  const updateStatus = useCallback(async (shipmentId, newStatus, details = {}) => {
    setLoading(true);
    try {
      // Upload details to IPFS
      let detailsURI = '';
      if (Object.keys(details).length > 0) {
        const response = await axios.post(`${API_URL}/ipfs/upload-json`, {
          shipmentId,
          status: newStatus,
          ...details,
          timestamp: new Date().toISOString()
        });
        detailsURI = response.data.data.ipfsURI;
      }

      // Update on blockchain
      const contract = await getContractWithSigner('trustChainCore');
      const tx = await contract.updateStatus(shipmentId, newStatus, detailsURI);
      const receipt = await tx.wait();

      setLoading(false);
      return { success: true, transactionHash: receipt.hash };
    } catch (error) {
      setLoading(false);
      throw error;
    }
  }, [getContractWithSigner]);

  // Transfer shipment
  const transferShipment = useCallback(async (shipmentId, toAddress) => {
    setLoading(true);
    try {
      const contract = await getContractWithSigner('trustChainCore');
      const tx = await contract.transferShipment(shipmentId, toAddress);
      const receipt = await tx.wait();

      setLoading(false);
      return { success: true, transactionHash: receipt.hash };
    } catch (error) {
      setLoading(false);
      throw error;
    }
  }, [getContractWithSigner]);

  // Flag dispute
  const flagDispute = useCallback(async (shipmentId, reason) => {
    setLoading(true);
    try {
      const contract = await getContractWithSigner('trustChainCore');
      const tx = await contract.flagDispute(shipmentId, reason);
      const receipt = await tx.wait();

      setLoading(false);
      return { success: true, transactionHash: receipt.hash };
    } catch (error) {
      setLoading(false);
      throw error;
    }
  }, [getContractWithSigner]);

  // Get shipment details
  const getShipment = useCallback(async (shipmentId) => {
    try {
      const response = await axios.get(`${API_URL}/shipments/${shipmentId}`);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  }, []);

  // Get user shipments
  const getUserShipments = useCallback(async (userAddress) => {
    try {
      const response = await axios.get(`${API_URL}/shipments/user/${userAddress}`);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  }, []);

  // Get shipment history
  const getShipmentHistory = useCallback(async (shipmentId) => {
    try {
      const response = await axios.get(`${API_URL}/shipments/${shipmentId}/history`);
      return response.data.data;
    } catch (error) {
      throw error;
    }
  }, []);

  const value = {
    shipments,
    loading,
    createShipment,
    updateStatus,
    transferShipment,
    flagDispute,
    getShipment,
    getUserShipments,
    getShipmentHistory
  };

  return <ShipmentContext.Provider value={value}>{children}</ShipmentContext.Provider>;
};
