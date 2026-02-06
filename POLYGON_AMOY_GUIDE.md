# 🟣 Polygon Amoy Testnet Guide

## ⚠️ Important: Mumbai is Deprecated

**Polygon Mumbai testnet (Chain ID: 80001) has been deprecated.**

The official replacement is **Polygon Amoy testnet (Chain ID: 80002)**.

This project has been fully updated to use Polygon Amoy.

---

## 🌐 Network Details

### Polygon Amoy Testnet

| Parameter | Value |
|-----------|-------|
| **Network Name** | Polygon Amoy |
| **Chain ID** | 80002 |
| **Currency Symbol** | MATIC |
| **RPC URL** | https://rpc-amoy.polygon.technology |
| **Block Explorer** | https://amoy.polygonscan.com |
| **Testnet** | Yes |

---

## 🔧 Add Amoy to MetaMask

### Method 1: Manual Configuration

1. Open MetaMask
2. Click network dropdown (top center)
3. Click "Add Network" or "Add Network Manually"
4. Enter these details:

```
Network Name: Polygon Amoy
RPC URL: https://rpc-amoy.polygon.technology
Chain ID: 80002
Currency Symbol: MATIC
Block Explorer URL: https://amoy.polygonscan.com
```

5. Click "Save"
6. Switch to Polygon Amoy network

### Method 2: One-Click Add (Chainlist)

1. Visit: https://chainlist.org/
2. Search: "Polygon Amoy"
3. Click "Connect Wallet"
4. Click "Add to MetaMask"

---

## 🚰 Get Testnet MATIC

### Official Polygon Faucet

**URL**: https://faucet.polygon.technology/

**Steps:**
1. Visit the faucet
2. Connect your wallet OR paste your address
3. Select **"Amoy"** from network dropdown
4. Select **"MATIC Token"**
5. Complete CAPTCHA if required
6. Click "Submit"
7. Wait 10-60 seconds

**Amount**: ~0.5 - 1 MATIC per request
**Cooldown**: 24 hours per address

### Alternative Faucets

If the official faucet is down:

1. **Alchemy Faucet**
   - URL: https://www.alchemy.com/faucets/polygon-amoy
   - Requires Alchemy account (free)

2. **QuickNode Faucet**
   - URL: https://faucet.quicknode.com/polygon/amoy
   - May require sign-up

3. **Polygon Discord**
   - Join: https://discord.gg/polygon
   - Request in faucet channel

---

## ✅ Verify Your Setup

### Check Balance in MetaMask
1. Switch to **Polygon Amoy** network
2. Your MATIC balance shows at top
3. Should see ~0.5+ MATIC after faucet request

### Check on Block Explorer
1. Visit: https://amoy.polygonscan.com/
2. Search your wallet address
3. View MATIC balance and transaction history

---

## 🚀 Deploy Your Smart Contracts

Once you have Amoy MATIC:

### 1. Update Environment Variables

Edit `contracts/.env`:
```env
POLYGON_RPC_URL=https://rpc-amoy.polygon.technology
PRIVATE_KEY=your_metamask_private_key_without_0x
POLYGONSCAN_API_KEY=your_api_key_optional
```

### 2. Deploy to Amoy

```bash
cd contracts
npx hardhat run scripts/deploy.js --network amoy
```

### 3. Verify Contracts (Optional)

```bash
npx hardhat verify --network amoy CONTRACT_ADDRESS
```

---

## 📊 Monitor Your Transactions

### Amoy PolygonScan
- **URL**: https://amoy.polygonscan.com/
- View transactions, contracts, and events
- Check gas usage and contract interactions

### MetaMask Activity
- Click "Activity" tab in MetaMask
- View pending/confirmed transactions
- See detailed transaction data

---

## 🔍 Key Differences: Amoy vs Mumbai

| Feature | Mumbai (Old) | Amoy (New) |
|---------|-------------|-----------|
| **Status** | Deprecated ❌ | Active ✅ |
| **Chain ID** | 80001 | 80002 |
| **RPC URL** | rpc-mumbai.maticvigil.com | rpc-amoy.polygon.technology |
| **Faucet** | Unreliable | Stable |
| **Support** | Ending | Full support |
| **Performance** | Degrading | Optimized |

---

## 🛠️ Troubleshooting

### "Insufficient funds for gas"
- **Solution**: Get more MATIC from faucet
- **Need**: Minimum 0.1 MATIC for deployment

### "Cannot connect to network"
- **Check**: RPC URL is correct
- **Try**: Alternative RPC: https://polygon-amoy.g.alchemy.com/v2/demo

### "Transaction stuck pending"
- **Wait**: Network may be congested
- **Check**: https://amoy.polygonscan.com/ for network status
- **Speed up**: Increase gas price in MetaMask

### "Wrong network" error in dApp
- **Solution**: Switch MetaMask to Polygon Amoy
- **Verify**: Chain ID shows 80002

### "Contract deployment failed"
- **Check**: Sufficient MATIC balance (>0.1)
- **Verify**: Private key is correct in .env
- **Ensure**: `.env` file is in contracts/ folder

---

## 💡 Best Practices

### Gas Management
- **Deployment**: ~0.1-0.3 MATIC
- **Transactions**: ~0.01-0.05 MATIC each
- **Buffer**: Keep 0.5+ MATIC for testing

### Security
- ⚠️ **Never share private keys**
- ✅ Use separate wallet for testnet
- ✅ Don't use mainnet wallet for testing
- ✅ Private key stays in `.env` (not committed to Git)

### Development Workflow
1. Test on local Hardhat network first
2. Deploy to Amoy for public testing
3. Verify contracts on PolygonScan
4. Only deploy to mainnet after thorough testing

---

## 📚 Additional Resources

### Official Documentation
- **Polygon Docs**: https://docs.polygon.technology/
- **Amoy Overview**: https://polygon.technology/blog/introducing-the-amoy-testnet
- **Faucet**: https://faucet.polygon.technology/

### Developer Tools
- **Hardhat**: https://hardhat.org/
- **Ethers.js**: https://docs.ethers.org/v6/
- **OpenZeppelin**: https://docs.openzeppelin.com/

### Community
- **Discord**: https://discord.gg/polygon
- **Forum**: https://forum.polygon.technology/
- **Twitter**: @0xPolygon

---

## 🎯 Quick Reference Card

```bash
# Network Details
Network: Polygon Amoy
Chain ID: 80002
RPC: https://rpc-amoy.polygon.technology
Explorer: https://amoy.polygonscan.com

# Get Testnet Tokens
Faucet: https://faucet.polygon.technology/
Select: Amoy + MATIC Token

# Deploy Commands
cd contracts
npx hardhat compile
npx hardhat test
npx hardhat run scripts/deploy.js --network amoy

# Verify Contract
npx hardhat verify --network amoy <ADDRESS>

# Console (for role management)
npx hardhat console --network amoy
```

---

## ✅ Migration Checklist

If migrating from Mumbai to Amoy:

- [ ] Update RPC URL to Amoy
- [ ] Change Chain ID from 80001 to 80002
- [ ] Add Amoy network to MetaMask
- [ ] Get Amoy MATIC from faucet
- [ ] Update hardhat.config.js
- [ ] Update frontend chain configuration
- [ ] Update all documentation references
- [ ] Test deployment on Amoy
- [ ] Update contract addresses in .env
- [ ] Test full application flow

---

## 🎉 You're All Set!

Your project is now configured for **Polygon Amoy testnet** - the stable, officially supported Polygon testnet with reliable faucet access and full ecosystem support.

**Ready to deploy?** Get 0.5+ MATIC from the faucet and run your deployment! 🚀
