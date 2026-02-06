# ✅ Polygon Amoy Migration - Final Checklist

## 📋 Pre-Deployment Checklist

### 1. Environment Setup
- [ ] **Add Amoy network to MetaMask**
  - Network Name: `Polygon Amoy`
  - Chain ID: `80002`
  - RPC URL: `https://rpc-amoy.polygon.technology`
  - Block Explorer: `https://amoy.polygonscan.com`

- [ ] **Get testnet MATIC**
  - Visit: https://faucet.polygon.technology/
  - Select "Amoy" network
  - Request tokens (you'll get ~0.5 MATIC)
  - Verify balance in MetaMask

- [ ] **Configure contracts/.env**
  ```env
  POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
  PRIVATE_KEY=your_metamask_private_key_without_0x
  POLYGONSCAN_API_KEY=optional_for_verification
  ```

- [ ] **Configure server/.env**
  ```env
  PORT=5000
  PINATA_API_KEY=your_pinata_key
  PINATA_SECRET_KEY=your_pinata_secret
  MONGODB_URI=mongodb://localhost:27017/trustchain
  ```

- [ ] **Configure client/.env**
  ```env
  VITE_API_URL=http://localhost:5000/api
  VITE_NETWORK_ID=80002
  VITE_WALLETCONNECT_PROJECT_ID=your_project_id
  ```

### 2. API Keys & Credentials
- [ ] **Pinata (IPFS)**
  - Sign up: https://www.pinata.cloud/
  - Create API key with admin permissions
  - Add to `server/.env`

- [ ] **WalletConnect**
  - Sign up: https://cloud.walletconnect.com/
  - Create new project
  - Copy Project ID to `client/.env`

- [ ] **PolygonScan API (Optional)**
  - Sign up: https://polygonscan.com/apis
  - Create API key
  - Add to `contracts/.env` for contract verification

### 3. Verify Installation
- [ ] All dependencies installed
  ```bash
  npm run install:all
  ```

- [ ] Contracts compile successfully
  ```bash
  cd contracts
  npx hardhat compile
  ```

- [ ] Tests pass
  ```bash
  cd contracts
  npx hardhat test
  ```

## 🚀 Deployment Checklist

### 1. Deploy Smart Contracts
- [ ] Ensure sufficient MATIC balance (0.3+ MATIC recommended)
- [ ] Run deployment script
  ```bash
  cd contracts
  npx hardhat run scripts/deploy.js --network amoy
  ```
- [ ] Save contract addresses from output
- [ ] Verify deployment on: https://amoy.polygonscan.com/

### 2. Update Contract Addresses
- [ ] Copy `TrustChainCore` address
- [ ] Copy `RolesManager` address
- [ ] Update `client/.env`:
  ```env
  VITE_TRUSTCHAIN_CORE_ADDRESS=0x...
  VITE_ROLES_MANAGER_ADDRESS=0x...
  ```

### 3. Verify Contracts (Optional but Recommended)
- [ ] Verify TrustChainCore
  ```bash
  npx hardhat verify --network amoy <TRUSTCHAIN_CORE_ADDRESS>
  ```
- [ ] Verify RolesManager
  ```bash
  npx hardhat verify --network amoy <ROLES_MANAGER_ADDRESS>
  ```

## ▶️ Launch Checklist

### 1. Start Backend
- [ ] Navigate to server folder
  ```bash
  cd server
  npm run dev
  ```
- [ ] Verify running on: http://localhost:5000
- [ ] Check health endpoint: http://localhost:5000/health

### 2. Start Frontend
- [ ] Open new terminal
- [ ] Navigate to client folder
  ```bash
  cd client
  npm run dev
  ```
- [ ] Verify running on: http://localhost:3000
- [ ] Check browser console for errors

### 3. Connect Wallet
- [ ] Open http://localhost:3000
- [ ] Click "Connect Wallet"
- [ ] Approve MetaMask connection
- [ ] Verify connected to Amoy (Chain ID: 80002)
- [ ] Check wallet shows connected on UI

## 🧪 Testing Checklist

### 1. Admin Setup
- [ ] Open Hardhat console
  ```bash
  cd contracts
  npx hardhat console --network amoy
  ```
- [ ] Attach to RolesManager contract
  ```javascript
  const RolesManager = await ethers.getContractFactory("RolesManager");
  const rolesManager = await RolesManager.attach("YOUR_ROLES_MANAGER_ADDRESS");
  ```

### 2. Register Users & Grant Roles
- [ ] Register factory user
  ```javascript
  await rolesManager.registerUser(
    "0xFactoryAddress",
    "Factory Name",
    "factory@example.com",
    "Organization"
  );
  ```
- [ ] Grant FACTORY_ROLE
  ```javascript
  const FACTORY_ROLE = ethers.keccak256(ethers.toUtf8Bytes("FACTORY_ROLE"));
  await rolesManager.grantRoleToUser(FACTORY_ROLE, "0xFactoryAddress");
  ```
- [ ] Repeat for other roles (WAREHOUSE, DRIVER, etc.)

### 3. Test Shipment Flow
- [ ] **Factory Panel**
  - [ ] Connect with factory wallet
  - [ ] Access factory panel
  - [ ] Create new shipment
  - [ ] Fill in product details
  - [ ] Generate QR code
  - [ ] Download QR code image

- [ ] **Warehouse Panel**
  - [ ] Switch to warehouse wallet
  - [ ] Scan/enter shipment ID
  - [ ] Update status to "At Warehouse"
  - [ ] Transfer to driver

- [ ] **Driver Panel**
  - [ ] Switch to driver wallet
  - [ ] Accept shipment
  - [ ] Update to "In Transit"
  - [ ] Mark as delivered

- [ ] **Customer Verification**
  - [ ] Open in incognito/no wallet
  - [ ] Scan QR code or enter ID
  - [ ] View full shipment history
  - [ ] Check authenticity badge
  - [ ] Verify all status updates visible

### 4. Verify Blockchain Data
- [ ] Open Amoy PolygonScan
- [ ] Search TrustChainCore address
- [ ] Check recent transactions
- [ ] Verify events emitted correctly
- [ ] Check gas costs are reasonable

## 🔍 Verification Checklist

### Network Configuration
- [ ] Frontend shows "Amoy" or "80002"
- [ ] MetaMask connected to correct network
- [ ] Transactions appear on Amoy PolygonScan
- [ ] No "wrong network" errors

### Smart Contract Functionality
- [ ] Can create shipments
- [ ] Can update shipment status
- [ ] Can transfer ownership
- [ ] Role restrictions work
- [ ] Events emit correctly
- [ ] QR codes generate properly

### IPFS Integration
- [ ] Metadata uploads to Pinata
- [ ] IPFS hashes stored on-chain
- [ ] Can retrieve metadata from IPFS
- [ ] Images/documents accessible

### UI/UX
- [ ] All pages load correctly
- [ ] Wallet connection smooth
- [ ] No console errors
- [ ] Forms validate properly
- [ ] Success/error toasts appear
- [ ] Loading states work

## 🐛 Troubleshooting Reference

| Issue | Solution |
|-------|----------|
| "Cannot connect wallet" | Ensure MetaMask installed, on Amoy network |
| "Insufficient funds" | Get more MATIC from faucet |
| "Transaction failed" | Check gas, wallet permissions, contract address |
| "Wrong network" | Switch MetaMask to Amoy (80002) |
| "IPFS upload failed" | Verify Pinata keys in server/.env |
| "Role denied" | Ensure user registered and role granted |
| "Contract not found" | Verify addresses in client/.env are correct |

## 📊 Success Metrics

After completing all checklists, you should have:

✅ Smart contracts deployed to Amoy testnet
✅ Contracts verified on PolygonScan
✅ Backend API running and accessible
✅ Frontend connected to correct network
✅ Admin account with role management access
✅ At least one user of each role type registered
✅ Successfully created and tracked test shipment
✅ QR code generation and scanning working
✅ Customer verification page functional
✅ All blockchain transactions visible on Amoy explorer

## 🎉 Final Steps

Once all checkboxes are complete:

1. **Document Your Deployment**
   - Save contract addresses
   - Note deployment transaction hashes
   - Record test user wallet addresses
   - Keep environment files backed up (securely!)

2. **Monitor Your Application**
   - Check Amoy PolygonScan regularly
   - Monitor backend logs
   - Watch for any errors

3. **Prepare for Mainnet** (when ready)
   - Audit smart contracts professionally
   - Load test the application
   - Prepare mainnet wallets with real MATIC
   - Update .env files for mainnet
   - Deploy to Polygon mainnet

## 📚 Quick Reference

```bash
# Faucet
https://faucet.polygon.technology/

# Block Explorer
https://amoy.polygonscan.com/

# Deploy
cd contracts && npx hardhat run scripts/deploy.js --network amoy

# Console
cd contracts && npx hardhat console --network amoy

# Start App
npm start  # (from root)
```

---

**Need Help?**
- See [POLYGON_AMOY_GUIDE.md](POLYGON_AMOY_GUIDE.md) for detailed Amoy setup
- See [MIGRATION_COMPLETE.md](MIGRATION_COMPLETE.md) for what changed
- See [NEXT_STEPS.md](NEXT_STEPS.md) for detailed deployment guide
- See [QUICKSTART.md](QUICKSTART.md) for quick setup instructions

**Ready to deploy? Start with the Pre-Deployment Checklist above!** ✅
