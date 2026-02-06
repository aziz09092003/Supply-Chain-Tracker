# 🚀 Quick Start Guide

## ✅ Installation Complete!

All dependencies have been successfully installed. Follow these steps to run the project:

## 📝 Environment Setup

### 1. Configure Contracts Environment

```bash
cd contracts
```

Create `.env` file:
```env
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=your_metamask_private_key_here
POLYGONSCAN_API_KEY=your_polygonscan_key_optional
```

### 2. Configure Server Environment

```bash
cd ../server
```

Create `.env` file:
```env
PORT=5000
NODE_ENV=development
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_KEY=your_pinata_secret_key
IPFS_GATEWAY=https://gateway.pinata.cloud/ipfs/
```

**Get Pinata API Keys:**
1. Go to https://www.pinata.cloud/
2. Sign up for free account
3. Navigate to API Keys section
4. Create new API key with full permissions

### 3. Configure Client Environment

```bash
cd ../client
```

Create `.env` file:
```env
VITE_API_URL=http://localhost:5000/api
VITE_TRUSTCHAIN_CORE_ADDRESS=
VITE_ROLES_MANAGER_ADDRESS=
VITE_NETWORK_ID=80002
VITE_WALLETCONNECT_PROJECT_ID=your_walletconnect_project_id
```

**Get WalletConnect Project ID:**
1. Go to https://cloud.walletconnect.com/
2. Sign up and create a new project
3. Copy the Project ID

## 🔨 Compile & Test Smart Contracts

```bash
cd contracts

# Compile contracts
npx hardhat compile

# Run tests
npx hardhat test

# Check test coverage
npx hardhat coverage
```

## 🚀 Deploy Smart Contracts

### Option 1: Local Development (Hardhat Network)

Terminal 1:
```bash
cd contracts
npx hardhat node
```

Terminal 2:
```bash
cd contracts
npx hardhat run scripts/deploy.js --network localhost
```

### Option 2: Amoy Testnet (Recommended for testing)

**Prerequisites:**
1. Get Amoy MATIC from faucet: https://faucet.polygon.technology/
2. Ensure you have MATIC in your wallet

```bash
cd contracts
npx hardhat run scripts/deploy.js --network amoy
```

After deployment, **copy contract addresses** from output and update:
- `client/.env` (VITE_TRUSTCHAIN_CORE_ADDRESS and VITE_ROLES_MANAGER_ADDRESS)

## ▶️ Run the Application

### Option 1: Run All Services Together

From root directory:
```bash
npm start
```

This will start both backend (port 5000) and frontend (port 3000).

### Option 2: Run Individually

**Terminal 1 - Backend:**
```bash
cd server
npm run dev
```

**Terminal 2 - Frontend:**
```bash
cd client
npm run dev
```

## 🌐 Access the Application

- **Frontend:** http://localhost:3000
- **Backend API:** http://localhost:5000
- **API Health:** http://localhost:5000/health

## 👤 Initial User Setup

After deploying contracts, you need to grant roles to users:

1. Open Hardhat console:
```bash
cd contracts
npx hardhat console --network amoy
```

2. Grant roles (example):
```javascript
const RolesManager = await ethers.getContractFactory("RolesManager");
const rolesManager = await RolesManager.attach("YOUR_ROLES_MANAGER_ADDRESS");

// Register user
await rolesManager.registerUser(
  "0xUserWalletAddress",
  "Factory Name",
  "factory@example.com",
  "Organization Name"
);

// Grant factory role
const FACTORY_ROLE = ethers.keccak256(ethers.toUtf8Bytes("FACTORY_ROLE"));
await rolesManager.grantRoleToUser(FACTORY_ROLE, "0xUserWalletAddress");
```

## 🎯 Testing the Application

1. **Connect Wallet:** Click "Connect Wallet" button (MetaMask required)
2. **Switch Network:** Change to Amoy testnet in MetaMask
3. **Access Dashboard:** Based on your role, you'll see different panels
4. **Create Shipment:** (Factory role) Create a test shipment
5. **Generate QR:** Download and scan the QR code
6. **Verify:** Visit the customer verification page

## ⚠️ Troubleshooting

### "Cannot connect to wallet"
- Ensure MetaMask is installed
- Check you're on the correct network (Amoy testnet)

### "Transaction failed"
- Check you have enough MATIC for gas
- Verify contract addresses in `.env` files are correct

### "IPFS upload failed"
- Verify Pinata API keys are correct
- Check internet connection

### "Role permission error"
- Ensure user has been registered and granted appropriate role
- Check wallet address matches registered address

## 📚 Additional Commands

```bash
# Run contract tests with gas reporting
cd contracts
REPORT_GAS=true npx hardhat test

# Verify contracts on PolygonScan
npx hardhat verify --network amoy CONTRACT_ADDRESS

# Build frontend for production
cd client
npm run build

# Lint code
cd server
npm run lint  # (if configured)
```

## 🎉 You're Ready!

Your TrustChain supply chain tracking dApp is now set up and ready to use!

For detailed documentation, see:
- `SETUP_GUIDE.md` - Complete setup instructions
- `ARCHITECTURE.md` - System architecture and design
- `README.md` - Project overview

Happy tracking! 🚀
