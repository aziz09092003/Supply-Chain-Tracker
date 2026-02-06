// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import "@openzeppelin/contracts-upgradeable/token/ERC721/ERC721Upgradeable.sol";
import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/utils/PausableUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/utils/ReentrancyGuardUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";

/**
 * @title TrustChainCore
 * @dev Core contract for supply chain tracking with role-based access control
 * @notice This contract manages the entire lifecycle of shipments in the supply chain
 */
contract TrustChainCore is 
    ERC721Upgradeable,
    AccessControlUpgradeable,
    PausableUpgradeable,
    ReentrancyGuardUpgradeable,
    UUPSUpgradeable
{

    // Role definitions
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant FACTORY_ROLE = keccak256("FACTORY_ROLE");
    bytes32 public constant WAREHOUSE_ROLE = keccak256("WAREHOUSE_ROLE");
    bytes32 public constant DRIVER_ROLE = keccak256("DRIVER_ROLE");
    bytes32 public constant DISTRIBUTOR_ROLE = keccak256("DISTRIBUTOR_ROLE");
    bytes32 public constant RETAILER_ROLE = keccak256("RETAILER_ROLE");
    bytes32 public constant UPGRADER_ROLE = keccak256("UPGRADER_ROLE");

    // Shipment status enumeration
    enum Status {
        Created,
        Stored,
        InTransit,
        Delivered,
        OnSale,
        Sold,
        Recalled
    }

    // Shipment structure
    struct Shipment {
        uint256 id;
        string sku;
        uint256 quantity;
        address currentOwner;
        Status status;
        string ipfsURI;
        string[] historyURIs;
        uint256 createdAt;
        uint256 updatedAt;
        bool isRecalled;
    }

    // Dispute structure
    struct Dispute {
        address flaggedBy;
        string reason;
        uint256 timestamp;
        bool resolved;
    }

    // Counter for shipment IDs
    uint256 private _shipmentIdCounter;

    // Mappings
    mapping(uint256 => Shipment) public shipments;
    mapping(uint256 => Dispute[]) public disputes;
    mapping(address => uint256[]) private _userShipments;
    mapping(string => uint256[]) private _skuToShipments;

    // Events
    event ShipmentCreated(
        uint256 indexed shipmentId,
        string sku,
        uint256 quantity,
        address indexed creator,
        string ipfsURI
    );

    event StatusUpdated(
        uint256 indexed shipmentId,
        Status oldStatus,
        Status newStatus,
        address indexed updatedBy,
        string detailsURI
    );

    event DisputeFlagged(
        uint256 indexed shipmentId,
        address indexed flaggedBy,
        string reason
    );

    event DisputeResolved(
        uint256 indexed shipmentId,
        uint256 disputeIndex,
        address indexed resolvedBy
    );

    event ShipmentRecalled(
        uint256 indexed shipmentId,
        address indexed recalledBy,
        string reason
    );

    event OwnershipTransferred(
        uint256 indexed shipmentId,
        address indexed from,
        address indexed to
    );

    /// @custom:oz-upgrades-unsafe-allow constructor
    constructor() {
        _disableInitializers();
    }

    /**
     * @dev Initialize the contract
     * @param admin Address of the admin
     */
    function initialize(address admin) public initializer {
        __ERC721_init("TrustChain Shipment", "TCSHIP");
        __AccessControl_init();
        __Pausable_init();
        __ReentrancyGuard_init();
        __UUPSUpgradeable_init();

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ADMIN_ROLE, admin);
        _grantRole(UPGRADER_ROLE, admin);
    }

    /**
     * @dev Create a new shipment
     * @param sku Stock Keeping Unit identifier
     * @param quantity Number of items in shipment
     * @param ipfsURI IPFS URI containing shipment metadata
     */
    function createShipment(
        string memory sku,
        uint256 quantity,
        string memory ipfsURI
    ) external onlyRole(FACTORY_ROLE) whenNotPaused nonReentrant returns (uint256) {
        require(bytes(sku).length > 0, "SKU cannot be empty");
        require(quantity > 0, "Quantity must be greater than 0");
        require(bytes(ipfsURI).length > 0, "IPFS URI cannot be empty");

        uint256 shipmentId = _shipmentIdCounter;
        _shipmentIdCounter++;

        Shipment storage newShipment = shipments[shipmentId];
        newShipment.id = shipmentId;
        newShipment.sku = sku;
        newShipment.quantity = quantity;
        newShipment.currentOwner = msg.sender;
        newShipment.status = Status.Created;
        newShipment.ipfsURI = ipfsURI;
        newShipment.createdAt = block.timestamp;
        newShipment.updatedAt = block.timestamp;
        newShipment.isRecalled = false;

        // Add initial history entry
        newShipment.historyURIs.push(ipfsURI);

        // Mint NFT
        _safeMint(msg.sender, shipmentId);

        // Update mappings
        _userShipments[msg.sender].push(shipmentId);
        _skuToShipments[sku].push(shipmentId);

        emit ShipmentCreated(shipmentId, sku, quantity, msg.sender, ipfsURI);

        return shipmentId;
    }

    /**
     * @dev Update shipment status
     * @param shipmentId ID of the shipment
     * @param newStatus New status to set
     * @param detailsURI IPFS URI containing update details
     */
    function updateStatus(
        uint256 shipmentId,
        Status newStatus,
        string memory detailsURI
    ) external whenNotPaused nonReentrant {
        require(_exists(shipmentId), "Shipment does not exist");
        Shipment storage shipment = shipments[shipmentId];
        require(!shipment.isRecalled, "Shipment has been recalled");
        require(_canUpdateStatus(shipmentId, newStatus), "Not authorized for this status update");

        Status oldStatus = shipment.status;
        shipment.status = newStatus;
        shipment.updatedAt = block.timestamp;

        // Add to history
        if (bytes(detailsURI).length > 0) {
            shipment.historyURIs.push(detailsURI);
        }

        emit StatusUpdated(shipmentId, oldStatus, newStatus, msg.sender, detailsURI);
    }

    /**
     * @dev Transfer shipment ownership to next party in chain
     * @param shipmentId ID of the shipment
     * @param to Address of the new owner
     */
    function transferShipment(
        uint256 shipmentId,
        address to
    ) external whenNotPaused nonReentrant {
        require(_exists(shipmentId), "Shipment does not exist");
        require(to != address(0), "Invalid recipient address");
        
        Shipment storage shipment = shipments[shipmentId];
        require(!shipment.isRecalled, "Shipment has been recalled");
        require(ownerOf(shipmentId) == msg.sender, "Not the shipment owner");

        address from = msg.sender;
        
        // Transfer the NFT
        _transfer(from, to, shipmentId);
        
        // Update shipment owner
        shipment.currentOwner = to;
        shipment.updatedAt = block.timestamp;

        // Update user shipments mapping
        _userShipments[to].push(shipmentId);

        emit OwnershipTransferred(shipmentId, from, to);
    }

    /**
     * @dev Flag a dispute for a shipment
     * @param shipmentId ID of the shipment
     * @param reason Reason for the dispute
     */
    function flagDispute(
        uint256 shipmentId,
        string memory reason
    ) external whenNotPaused {
        require(_exists(shipmentId), "Shipment does not exist");
        require(bytes(reason).length > 0, "Reason cannot be empty");

        Dispute memory newDispute = Dispute({
            flaggedBy: msg.sender,
            reason: reason,
            timestamp: block.timestamp,
            resolved: false
        });

        disputes[shipmentId].push(newDispute);

        emit DisputeFlagged(shipmentId, msg.sender, reason);
    }

    /**
     * @dev Resolve a dispute
     * @param shipmentId ID of the shipment
     * @param disputeIndex Index of the dispute to resolve
     */
    function resolveDispute(
        uint256 shipmentId,
        uint256 disputeIndex
    ) external onlyRole(ADMIN_ROLE) {
        require(_exists(shipmentId), "Shipment does not exist");
        require(disputeIndex < disputes[shipmentId].length, "Invalid dispute index");
        require(!disputes[shipmentId][disputeIndex].resolved, "Dispute already resolved");

        disputes[shipmentId][disputeIndex].resolved = true;

        emit DisputeResolved(shipmentId, disputeIndex, msg.sender);
    }

    /**
     * @dev Recall a shipment
     * @param shipmentId ID of the shipment
     * @param reason Reason for recall
     */
    function recallShipment(
        uint256 shipmentId,
        string memory reason
    ) external onlyRole(ADMIN_ROLE) {
        require(_exists(shipmentId), "Shipment does not exist");
        require(!shipments[shipmentId].isRecalled, "Already recalled");

        shipments[shipmentId].isRecalled = true;
        shipments[shipmentId].status = Status.Recalled;
        shipments[shipmentId].updatedAt = block.timestamp;

        emit ShipmentRecalled(shipmentId, msg.sender, reason);
    }

    /**
     * @dev Get full history of a shipment
     * @param shipmentId ID of the shipment
     * @return Array of IPFS URIs representing the history
     */
    function getFullHistory(uint256 shipmentId) external view returns (string[] memory) {
        require(_exists(shipmentId), "Shipment does not exist");
        return shipments[shipmentId].historyURIs;
    }

    /**
     * @dev Get all disputes for a shipment
     * @param shipmentId ID of the shipment
     * @return Array of disputes
     */
    function getDisputes(uint256 shipmentId) external view returns (Dispute[] memory) {
        require(_exists(shipmentId), "Shipment does not exist");
        return disputes[shipmentId];
    }

    /**
     * @dev Get shipments by user
     * @param user Address of the user
     * @return Array of shipment IDs
     */
    function getShipmentsByUser(address user) external view returns (uint256[] memory) {
        return _userShipments[user];
    }

    /**
     * @dev Get shipments by SKU
     * @param sku Stock Keeping Unit identifier
     * @return Array of shipment IDs
     */
    function getShipmentsBySKU(string memory sku) external view returns (uint256[] memory) {
        return _skuToShipments[sku];
    }

    /**
     * @dev Get shipment details
     * @param shipmentId ID of the shipment
     * @return Shipment struct
     */
    function getShipment(uint256 shipmentId) external view returns (Shipment memory) {
        require(_exists(shipmentId), "Shipment does not exist");
        return shipments[shipmentId];
    }

    /**
     * @dev Pause contract
     */
    function pause() external onlyRole(ADMIN_ROLE) {
        _pause();
    }

    /**
     * @dev Unpause contract
     */
    function unpause() external onlyRole(ADMIN_ROLE) {
        _unpause();
    }

    /**
     * @dev Check if user can update to a specific status
     * @param shipmentId ID of the shipment
     * @param newStatus New status to check
     * @return bool indicating if update is allowed
     */
    function _canUpdateStatus(uint256 shipmentId, Status newStatus) private view returns (bool) {
        // Admin can update to any status
        if (hasRole(ADMIN_ROLE, msg.sender)) {
            return true;
        }

        Status currentStatus = shipments[shipmentId].status;

        // Factory can only create and mark as stored initially
        if (hasRole(FACTORY_ROLE, msg.sender)) {
            return (currentStatus == Status.Created && newStatus == Status.Stored);
        }

        // Warehouse can store
        if (hasRole(WAREHOUSE_ROLE, msg.sender)) {
            return (currentStatus == Status.Created && newStatus == Status.Stored) ||
                   (currentStatus == Status.InTransit && newStatus == Status.Stored);
        }

        // Driver can mark as in transit and delivered
        if (hasRole(DRIVER_ROLE, msg.sender)) {
            return (currentStatus == Status.Stored && newStatus == Status.InTransit) ||
                   (currentStatus == Status.InTransit && newStatus == Status.Delivered);
        }

        // Distributor can receive deliveries
        if (hasRole(DISTRIBUTOR_ROLE, msg.sender)) {
            return (currentStatus == Status.Delivered && newStatus == Status.Stored) ||
                   (currentStatus == Status.Stored && newStatus == Status.InTransit);
        }

        // Retailer can mark as on sale and sold
        if (hasRole(RETAILER_ROLE, msg.sender)) {
            return (currentStatus == Status.Delivered && newStatus == Status.OnSale) ||
                   (currentStatus == Status.OnSale && newStatus == Status.Sold);
        }

        return false;
    }

    /**
     * @dev Check if token exists
     * @param tokenId Token ID to check
     * @return bool indicating if token exists
     */
    function _exists(uint256 tokenId) internal view returns (bool) {
        return _ownerOf(tokenId) != address(0);
    }

    /**
     * @dev Authorize upgrade (UUPS pattern)
     * @param newImplementation Address of new implementation
     */
    function _authorizeUpgrade(address newImplementation) internal override onlyRole(UPGRADER_ROLE) {}

    /**
     * @dev Required override for supportsInterface
     */
    function supportsInterface(bytes4 interfaceId)
        public
        view
        override(ERC721Upgradeable, AccessControlUpgradeable)
        returns (bool)
    {
        return super.supportsInterface(interfaceId);
    }
}
