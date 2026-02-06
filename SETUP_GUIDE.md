# TrustChain Setup Guide

## 📋 Prerequisites

- Node.js v18+ and npm
- MetaMask or compatible Web3 wallet
- Git

## 🚀 Installation

### 1. Install Dependencies

```bash
# Install root dependencies
npm install

# Install all workspace dependencies
npm run install:all
```

### 2. Environment Configuration

#### Contracts (.env in contracts folder)
```bash
cd contracts
cp ../.env.example .env
```

Edit `contracts/.env`:
```
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=your_private_key_here
POLYGONSCAN_API_KEY=your_polygonscan_api_key
```

#### Server (.env in server folder)
```bash
cd ../server
cp ../.env.example .env
```

Edit `server/.env`:
```
PORT=5000
PINATA_API_KEY=your_pinata_api_key
PINATA_SECRET_KEY=your_pinata_secret_key
MONGODB_URI=mongodb://localhost:27017/trustchain
```

#### Client (.env in client folder)
```bash
cd ../client
cp .env.example .env
```

Edit `client/.env`:
```
VITE_API_URL=http://localhost:5000/api
VITE_WALLETCONNECT_PROJECT_ID=your_project_id
```

### 3. Deploy Smart Contracts

```bash
cd contracts

# Compile contracts
npx hardhat compile

# Run tests
npx hardhat test

# Deploy to local network
npx hardhat node  # In one terminal
npx hardhat run scripts/deploy.js --network localhost  # In another

# Deploy to Amoy testnet
npx hardhat run scripts/deploy.js --network amoy
```

After deployment, copy contract addresses to:
- `server/.env` (if needed)
- `client/.env` (VITE_TRUSTCHAIN_CORE_ADDRESS, VITE_ROLES_MANAGER_ADDRESS)

### 4. Start Development Servers

#### Option 1: Start all services together
```bash
# From root directory
npm start
```

#### Option 2: Start individually

**Terminal 1 - Blockchain (optional for local dev)**
```bash
cd contracts
npx hardhat node
```

**Terminal 2 - Backend**
```bash
cd server
npm run dev
```

**Terminal 3 - Frontend**
```bash
cd client
npm run dev
```

## 🔑 Getting Test MATIC

For Amoy testnet:
1. Visit https://faucet.polygon.technology/
2. Enter your wallet address
3. Select "Amoy" network
4. Receive test MATIC tokens

## 👤 Initial Setup

### Grant Roles to Users

After deployment, use the admin account to grant roles:

```javascript
// Connect to the contracts with admin wallet
const rolesManager = await ethers.getContractAt("RolesManager", ROLES_MANAGER_ADDRESS);

// Register and grant factory role
await rolesManager.registerUser(
  factoryAddress,
  "Factory Name",
  "factory@example.com",
  "Organization Name"
);
await rolesManager.grantRoleToUser(
  ethers.keccak256(ethers.toUtf8Bytes("FACTORY_ROLE")),
  factoryAddress
);
```

## 📱 Using the Application

### For Factory
1. Connect wallet with FACTORY_ROLE
2. Navigate to Factory Panel
3. Create new shipments
4. Generate QR codes
5. Assign shipments to next party

### For Warehouse/Driver/Distributor/Retailer
1. Connect wallet with appropriate role
2. Scan QR codes
3. Update shipment status
4. Transfer to next party

### For Customers
1. No wallet needed
2. Scan QR code on product
3. View full shipment history
4. Verify authenticity

## 🧪 Testing Smart Contracts

```bash
cd contracts
npx hardhat test
npx hardhat coverage  # For coverage report
```

## 📦 Building for Production

### Frontend
```bash
cd client
npm run build
# Output in client/build/
```

### Deploy frontend to Vercel
```bash
cd client
vercel --prod
```

### Deploy backend
- Update environment variables on hosting platform
- Deploy to Heroku, AWS, or similar
- Ensure CORS is properly configured

## 🔒 Security Checklist

- [ ] Never commit .env files
- [ ] Keep private keys secure
- [ ] Use environment variables for sensitive data
- [ ] Enable rate limiting on API
- [ ] Use HTTPS in production
- [ ] Audit smart contracts before mainnet deployment
- [ ] Set up monitoring and alerts
- [ ] Regular security updates

## 🐛 Troubleshooting

### Contract Deployment Fails
- Check you have enough MATIC for gas
- Verify RPC URL is correct
- Ensure private key is valid

### Frontend Can't Connect to Wallet
- Check MetaMask is installed
- Verify network is set to Amoy/Polygon
- Clear browser cache
- Check WalletConnect project ID

### Backend IPFS Upload Fails
- Verify Pinata API keys are correct
- Check file size limits
- Ensure internet connection

### Transaction Fails
- Insufficient gas
- Wrong role/permissions
- Contract is paused
- Invalid input data

## 📚 Additional Resources

- [Hardhat Documentation](https://hardhat.org/docs)
- [Polygon Documentation](https://docs.polygon.technology/)
- [RainbowKit Docs](https://www.rainbowkit.com/docs/introduction)
- [IPFS Documentation](https://docs.ipfs.tech/)

## 🤝 Support

For issues and questions:
- Check existing GitHub issues
- Create a new issue with detailed description
- Include error messages and logs

## 📄 License

MIT License - See LICENSE file for details
