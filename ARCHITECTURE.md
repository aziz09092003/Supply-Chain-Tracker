# TrustChain Architecture Documentation

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Frontend (React)                     │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │  Admin   │  │ Factory  │  │Warehouse │  │ Customer │   │
│  │  Panel   │  │  Panel   │  │  Panel   │  │  Verify  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
│       │              │              │              │         │
│       └──────────────┴──────────────┴──────────────┘         │
│                         │                                    │
│                  ┌──────┴──────┐                            │
│                  │ WalletConnect│                            │
│                  │  RainbowKit  │                            │
│                  └──────┬──────┘                            │
└─────────────────────────┼────────────────────────────────────┘
                          │
┌─────────────────────────┼────────────────────────────────────┐
│                   Backend (Node.js/Express)                   │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │
│  │   IPFS   │  │Blockchain│  │ Database │  │Analytics │   │
│  │ Service  │  │ Service  │  │  Cache   │  │ Service  │   │
│  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │
└─────────────────────────┬────────────────────────────────────┘
                          │
┌─────────────────────────┼────────────────────────────────────┐
│                   Blockchain Layer                            │
│  ┌──────────────────┐      ┌──────────────────┐             │
│  │  TrustChainCore  │◄────►│  RolesManager    │             │
│  │   (ERC-721)      │      │  (AccessControl) │             │
│  └──────────────────┘      └──────────────────┘             │
│           │                                                   │
│    ┌──────┴──────┐                                          │
│    │   Polygon   │                                          │
│    │   Network   │                                          │
│    └─────────────┘                                          │
└───────────────────────────────────────────────────────────────┘
                          │
┌─────────────────────────┼────────────────────────────────────┐
│                    Storage Layer                              │
│  ┌──────────────────┐      ┌──────────────────┐             │
│  │   IPFS/Pinata    │      │    MongoDB       │             │
│  │   (Metadata)     │      │   (Cache/Logs)   │             │
│  └──────────────────┘      └──────────────────┘             │
└───────────────────────────────────────────────────────────────┘
```

## Data Flow

### 1. Shipment Creation Flow
```
Factory → Upload metadata to IPFS → Mint NFT on blockchain
         → Generate QR code → Assign to Warehouse
```

### 2. Status Update Flow
```
Scan QR → Upload update to IPFS → Update blockchain status
        → Emit event → Update frontend
```

### 3. Transfer Flow
```
Current owner → Transfer NFT → Update ownership on-chain
              → Next party receives notification
```

### 4. Customer Verification Flow
```
Scan QR → Fetch shipment from blockchain → Load history from IPFS
        → Display timeline → Show authenticity badge
```

## Smart Contract Design

### TrustChainCore
- **Inheritance**: ERC721, AccessControl, Pausable, ReentrancyGuard, UUPS
- **Key Functions**:
  - `createShipment()`: Mint new shipment NFT
  - `updateStatus()`: Update shipment status with IPFS details
  - `transferShipment()`: Transfer ownership to next party
  - `flagDispute()`: Flag issues for admin review
  - `recallShipment()`: Admin recall functionality

### RolesManager
- **Inheritance**: AccessControl, UUPS
- **Key Functions**:
  - `registerUser()`: Register new user with profile
  - `grantRoleToUser()`: Assign role to user
  - `revokeRoleFromUser()`: Remove role from user
  - `getUserProfile()`: Get user information
  - `getUserRoles()`: Get all roles for user

## Role-Based Access Control

| Role | Permissions |
|------|-------------|
| ADMIN | Full system access, role management, disputes, recalls |
| FACTORY | Create shipments, generate QR codes |
| WAREHOUSE | Update storage status, scan incoming/outgoing |
| DRIVER | Mark in-transit, delivery confirmation, GPS logging |
| DISTRIBUTOR | Receive shipments, forward to retailers |
| RETAILER | Mark on-sale, sold, customer handoff |
| Customer | Public verification (no role required) |

## Security Measures

1. **Smart Contract Security**
   - ReentrancyGuard on all state-changing functions
   - Role-based access control
   - Pausable in case of emergency
   - UUPS upgradeable pattern
   - Input validation

2. **Backend Security**
   - Rate limiting
   - Helmet.js for HTTP headers
   - CORS configuration
   - Input sanitization
   - JWT tokens (optional)

3. **Frontend Security**
   - Wallet-only authentication
   - Client-side validation
   - HTTPS only in production
   - XSS protection

## Scalability Considerations

1. **Blockchain**
   - Polygon for low gas fees
   - Batch operations where possible
   - Off-chain metadata storage (IPFS)

2. **Backend**
   - Database caching for blockchain data
   - CDN for static assets
   - Load balancing for API

3. **Frontend**
   - Code splitting
   - Lazy loading
   - Service worker caching
   - PWA for offline capability

## Technology Stack

### Smart Contracts
- Solidity ^0.8.20
- OpenZeppelin Contracts
- Hardhat
- Ethers.js

### Backend
- Node.js
- Express.js
- Ethers.js v6
- IPFS HTTP Client
- MongoDB/PostgreSQL

### Frontend
- React 18
- Vite
- RainbowKit
- Wagmi
- Tailwind CSS
- Recharts
- QRCode libraries

## Deployment Architecture

### Development
```
Local Hardhat Network → Local Backend → Local Frontend
```

### Staging
```
Amoy Testnet → AWS/Heroku Backend → Vercel Frontend
```

### Production
```
Polygon Mainnet → Production Backend → Production Frontend
                    (Load Balanced)      (CDN)
```

## Monitoring & Maintenance

1. **Blockchain Events**
   - Monitor all contract events
   - Alert on suspicious activity
   - Track gas usage

2. **Backend Metrics**
   - API response times
   - Error rates
   - IPFS upload success rate

3. **Frontend Analytics**
   - User engagement
   - QR scan success rate
   - Transaction completion rate

## Future Enhancements

1. Mobile native apps (React Native)
2. Multi-language support
3. Advanced analytics dashboard
4. IoT sensor integration
5. AI-powered fraud detection
6. Cross-chain compatibility
7. Batch QR code generation
8. Email/SMS notifications
9. Export to PDF reports
10. API for third-party integration
