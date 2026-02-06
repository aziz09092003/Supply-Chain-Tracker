import React, { createContext, useContext, useState, useEffect } from 'react';
import { useAccount } from 'wagmi';
import { ethers } from 'ethers';
import TrustChainCoreABI from '../../../contracts/artifacts/contracts/TrustChainCore.sol/TrustChainCore.json';
import RolesManagerABI from '../../../contracts/artifacts/contracts/RolesManager.sol/RolesManager.json';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const { address, isConnected } = useAccount();
  const [user, setUser] = useState(null);
  const [roles, setRoles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [contracts, setContracts] = useState({});

  // Initialize contracts
  useEffect(() => {
    const initContracts = async () => {
      if (window.ethereum) {
        const provider = new ethers.BrowserProvider(window.ethereum);
        
        const trustChainCore = new ethers.Contract(
          import.meta.env.VITE_TRUSTCHAIN_CORE_ADDRESS,
          TrustChainCoreABI.abi,
          provider
        );

        const rolesManager = new ethers.Contract(
          import.meta.env.VITE_ROLES_MANAGER_ADDRESS,
          RolesManagerABI.abi,
          provider
        );

        setContracts({ trustChainCore, rolesManager, provider });
      }
    };

    initContracts();
  }, []);

  // Load user data when wallet connects
  useEffect(() => {
    const loadUserData = async () => {
      if (isConnected && address && contracts.rolesManager) {
        setLoading(true);
        try {
          // Get user profile from blockchain
          const profile = await contracts.rolesManager.getUserProfile(address);
          const userRoles = await contracts.rolesManager.getUserRoles(address);
          
          // Convert role bytes to readable strings
          const roleNames = await Promise.all(
            userRoles.map(role => contracts.rolesManager.getRoleName(role))
          );

          setUser({
            address,
            name: profile.name,
            email: profile.email,
            organizationName: profile.organizationName,
            isActive: profile.isActive,
            registeredAt: new Date(Number(profile.registeredAt) * 1000)
          });
          
          setRoles(roleNames);
        } catch (error) {
          console.error('Error loading user data:', error);
          setUser({ address });
          setRoles([]);
        }
        setLoading(false);
      } else {
        setUser(null);
        setRoles([]);
        setLoading(false);
      }
    };

    loadUserData();
  }, [isConnected, address, contracts.rolesManager]);

  // Check if user has specific role
  const hasRole = (roleName) => {
    return roles.includes(roleName);
  };

  // Get contract with signer
  const getContractWithSigner = async (contractName) => {
    if (!contracts.provider) return null;
    
    const signer = await contracts.provider.getSigner();
    const contract = contracts[contractName];
    
    return contract.connect(signer);
  };

  // Get primary role for routing
  const getPrimaryRole = () => {
    if (roles.includes('ADMIN')) return 'admin';
    if (roles.includes('FACTORY')) return 'factory';
    if (roles.includes('WAREHOUSE')) return 'warehouse';
    if (roles.includes('DRIVER')) return 'driver';
    if (roles.includes('DISTRIBUTOR')) return 'distributor';
    if (roles.includes('RETAILER')) return 'retailer';
    return null;
  };

  const value = {
    user,
    roles,
    loading,
    isAuthenticated: isConnected && user !== null,
    hasRole,
    getPrimaryRole,
    contracts,
    getContractWithSigner
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
