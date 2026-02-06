# 🎉 Setup Complete - Next Steps

## ✅ Completed:
- ✅ Dependencies installed
- ✅ Environment files created
- ✅ Smart contracts compiled successfully
- ✅ All 21 tests passed

## 📝 Before Deployment:

### 1. Get Required API Keys & Credentials

#### A. MetaMask Private Key (Required for deployment)
1. Open MetaMask
2. Click the three dots → Account Details → Export Private Key
3. Enter your password
4. **Copy the private key** (64 characters, no 0x prefix)
5. Update `contracts/.env`:
   ```
   PRIVATE_KEY=your_actual_private_key_here
   ```

#### B. Get Polygon Amoy Testnet MATIC (Required for gas fees)
1. Visit: https://faucet.polygon.technology/
2. Select "Amoy" network
3. Paste your wallet address
4. Click "Submit" - you'll receive test MATIC

#### C. Pinata API Keys (Required for IPFS)
1. Go to: https://www.pinata.cloud/
2. Sign up (free account)
3. Go to "API Keys" section
4. Click "New Key"
5. Enable "Admin" permissions
6. Copy API Key and API Secret
7. Update `server/.env`:
   ```
   PINATA_API_KEY=your_pinata_api_key
   PINATA_SECRET_KEY=your_pinata_secret
   ```

#### D. WalletConnect Project ID (Required for frontend)
1. Go to: https://cloud.walletconnect.com/
2. Sign up and create new project
3. Copy the Project ID
4. Update `client/.env`:
   ```
   VITE_WALLETCONNECT_PROJECT_ID=your_project_id
   ```

## 🚀 Deployment Steps:

### Option 1: Deploy to Local Network (Quick Testing)

**Terminal 1** - Start local blockchain:
```powershell
cd contracts
npx hardhat node
```
Keep this running!

**Terminal 2** - Deploy contracts:
```powershell
cd contracts
npx hardhat run scripts/deploy.js --network localhost
```

### Option 2: Deploy to Polygon Amoy Testnet (Recommended)

Make sure you have:
- ✅ Added private key to `contracts/.env`
- ✅ Amoy MATIC in your wallet

```powershell
cd contracts
npx hardhat run scripts/deploy.js --network amoy
```

**After deployment:**
1. Copy the contract addresses from the output
2. Update `client/.env`:
   ```
   VITE_TRUSTCHAIN_CORE_ADDRESS=0x...
   VITE_ROLES_MANAGER_ADDRESS=0x...
   ```

## ▶️ Run the Application:

### Start Backend:
```powershell
cd server
npm run dev
```
Should run on: http://localhost:5000

### Start Frontend (New Terminal):
```powershell
cd client
npm run dev
```
Should run on: http://localhost:3000

### Or Start Both Together (From Root):
```powershell
npm start
```

## 🎯 Test the Application:

1. Open http://localhost:3000
2. Click "Connect Wallet"
3. Connect MetaMask
4. Switch to Amoy network in MetaMask

## 👤 Grant Roles (Admin Only):

After deployment, you need to assign roles to users. Use Hardhat console:

```powershell
cd contracts
npx hardhat console --network amoy
```

Then in the console:
```javascript
const RolesManager = await ethers.getContractFactory("RolesManager");
const rolesManager = await RolesManager.attach("YOUR_ROLES_MANAGER_ADDRESS");

// Grant FACTORY role to an address
const FACTORY_ROLE = ethers.keccak256(ethers.toUtf8Bytes("FACTORY_ROLE"));
await rolesManager.registerUser(
  "0xFactoryWalletAddress",
  "Factory Name",
  "factory@example.com",
  "Organization Name"
);
await rolesManager.grantRoleToUser(FACTORY_ROLE, "0xFactoryWalletAddress");
```

Available roles:
- `ADMIN_ROLE` - Full access
- `FACTORY_ROLE` - Create shipments
- `WAREHOUSE_ROLE` - Storage management
- `DRIVER_ROLE` - Transit updates
- `DISTRIBUTOR_ROLE` - Distribution
- `RETAILER_ROLE` - Sales

## 🐛 Common Issues:

**"Cannot connect to wallet"**
- Install MetaMask extension
- Switch to Amoy/Localhost network

**"Transaction failed"**
- Check you have MATIC for gas
- Verify contract addresses are correct

**"Role permission denied"**
- User must be registered and granted role
- Check wallet address is correct

## 📊 Monitor Your Deployment:

- **Amoy PolygonScan**: https://amoy.polygonscan.com/
- Search your contract address to see transactions
- **Backend Health**: http://localhost:5000/health
- **IPFS Gateway**: Check your Pinata dashboard

## 🎉 You're Ready!

Your TrustChain dApp is fully set up. Follow the deployment steps above to get it running!

**Need Help?**
- Check SETUP_GUIDE.md for detailed instructions
- Review ARCHITECTURE.md for system design
- All tests passed means contracts are working correctly
