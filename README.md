# TrustChain - Blockchain Supply Chain Tracker

A fully decentralized, QR-code driven, blockchain-based supply chain tracking dApp ensuring transparency, immutability, and anti-counterfeiting.

## 🚀 Features

- **Blockchain Tracking**: Immutable record of every supply chain step
- **QR Code System**: Easy scanning and verification
- **IPFS Storage**: Decentralized metadata and document storage
- **Role-Based Access**: ADMIN, FACTORY, WAREHOUSE, DRIVER, DISTRIBUTOR, RETAILER
- **Multi-Panel Interface**: Dedicated dashboards for each role
- **Mobile PWA**: Works offline with sync capabilities
- **Dispute Management**: Flag and resolve issues
- **Product Recalls**: Quick recall system for safety
- **Analytics**: Real-time charts and insights

## 🛠 Tech Stack

### Frontend
- React.js with Hooks & Context API
- Tailwind CSS
- WalletConnect / RainbowKit
- QR Code generation & scanning
- Recharts for analytics
- Leaflet.js for maps
- PWA support

### Backend
- Node.js + Express.js
- Ethers.js
- IPFS (Pinata/Infura)
- MongoDB/PostgreSQL
- Security: Helmet.js, rate limiting

### Blockchain
- Polygon (Amoy testnet)
- Solidity smart contracts
- OpenZeppelin libraries
- ERC-721 / ERC-1155 tokens
- UUPS Proxy pattern
- Hardhat development

## 📁 Project Structure

```
trustchain/
├── client/           # React frontend
├── server/           # Node.js backend
├── contracts/        # Solidity smart contracts
└── docs/            # Documentation
```

## 🔧 Installation

```bash
# Install all dependencies
npm run install:all

# Setup environment variables
cp .env.example .env
# Edit .env with your configuration
```

## 🎯 Development

```bash
# Run blockchain node
npm run dev:contracts

# Run backend server
npm run dev:server

# Run frontend
npm run dev:client

# Or run all together
npm start
```

## 🧪 Testing

```bash
# Test smart contracts
npm run test:contracts
```

## 🚀 Deployment

```bash
# Deploy to Amoy testnet
npm run deploy:testnet

# Build frontend for production
npm run build:client
```

## 🔐 Security

- Wallet-based authentication only
- Role-based access control enforced on-chain
- Input sanitization & rate limiting
- HTTPS only in production
- No sensitive data on blockchain

## 📱 Supported Roles

1. **Admin**: System management, analytics, disputes, recalls
2. **Factory**: Create shipments, generate QR codes
3. **Warehouse**: Storage management, inventory
4. **Driver**: Pickup/delivery with GPS tracking
5. **Distributor**: Receipt verification
6. **Retailer**: Sales management
7. **Customer**: Public verification (no login)

## 🌍 Localization

- English
- Urdu

## 📄 License

MIT License

## 👥 Support

For issues and feature requests, please create an issue in the repository.
