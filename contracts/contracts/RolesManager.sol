// SPDX-License-Identifier: MIT
pragma solidity ^0.8.22;

import "@openzeppelin/contracts-upgradeable/access/AccessControlUpgradeable.sol";
import "@openzeppelin/contracts-upgradeable/proxy/utils/UUPSUpgradeable.sol";

/**
 * @title RolesManager
 * @dev Manages role assignments for the TrustChain system
 * @notice This contract handles all role management operations
 */
contract RolesManager is AccessControlUpgradeable, UUPSUpgradeable {
    
    // Role definitions (matching TrustChainCore)
    bytes32 public constant ADMIN_ROLE = keccak256("ADMIN_ROLE");
    bytes32 public constant FACTORY_ROLE = keccak256("FACTORY_ROLE");
    bytes32 public constant WAREHOUSE_ROLE = keccak256("WAREHOUSE_ROLE");
    bytes32 public constant DRIVER_ROLE = keccak256("DRIVER_ROLE");
    bytes32 public constant DISTRIBUTOR_ROLE = keccak256("DISTRIBUTOR_ROLE");
    bytes32 public constant RETAILER_ROLE = keccak256("RETAILER_ROLE");
    bytes32 public constant UPGRADER_ROLE = keccak256("UPGRADER_ROLE");

    // User profile structure
    struct UserProfile {
        address userAddress;
        string name;
        string email;
        string organizationName;
        bytes32[] roles;
        bool isActive;
        uint256 registeredAt;
    }

    // Mappings
    mapping(address => UserProfile) public userProfiles;
    mapping(bytes32 => address[]) private _roleMembers;
    address[] private _allUsers;

    // Events
    event UserRegistered(
        address indexed userAddress,
        string name,
        string organizationName
    );

    event UserDeactivated(
        address indexed userAddress,
        address indexed deactivatedBy
    );

    event UserActivated(
        address indexed userAddress,
        address indexed activatedBy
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
        __AccessControl_init();
        __UUPSUpgradeable_init();

        _grantRole(DEFAULT_ADMIN_ROLE, admin);
        _grantRole(ADMIN_ROLE, admin);
        _grantRole(UPGRADER_ROLE, admin);

        // Register admin
        _registerUser(admin, "System Admin", "", "TrustChain");
    }

    /**
     * @dev Register a new user with profile information
     * @param userAddress Address of the user
     * @param name Name of the user
     * @param email Email of the user
     * @param organizationName Organization name
     */
    function registerUser(
        address userAddress,
        string memory name,
        string memory email,
        string memory organizationName
    ) external onlyRole(ADMIN_ROLE) {
        require(userAddress != address(0), "Invalid address");
        require(bytes(name).length > 0, "Name cannot be empty");
        require(!userProfiles[userAddress].isActive, "User already registered");

        _registerUser(userAddress, name, email, organizationName);
    }

    /**
     * @dev Internal function to register a user
     */
    function _registerUser(
        address userAddress,
        string memory name,
        string memory email,
        string memory organizationName
    ) private {
        UserProfile storage profile = userProfiles[userAddress];
        profile.userAddress = userAddress;
        profile.name = name;
        profile.email = email;
        profile.organizationName = organizationName;
        profile.isActive = true;
        profile.registeredAt = block.timestamp;

        _allUsers.push(userAddress);

        emit UserRegistered(userAddress, name, organizationName);
    }

    /**
     * @dev Grant a role to a user
     * @param role Role to grant
     * @param account Address to grant role to
     */
    function grantRoleToUser(bytes32 role, address account) external onlyRole(ADMIN_ROLE) {
        require(account != address(0), "Invalid address");
        require(userProfiles[account].isActive, "User not registered or inactive");
        require(_isValidRole(role), "Invalid role");

        grantRole(role, account);
        
        // Add to role members if not already present
        bool alreadyMember = false;
        for (uint i = 0; i < _roleMembers[role].length; i++) {
            if (_roleMembers[role][i] == account) {
                alreadyMember = true;
                break;
            }
        }
        
        if (!alreadyMember) {
            _roleMembers[role].push(account);
            userProfiles[account].roles.push(role);
        }
    }

    /**
     * @dev Revoke a role from a user
     * @param role Role to revoke
     * @param account Address to revoke role from
     */
    function revokeRoleFromUser(bytes32 role, address account) external onlyRole(ADMIN_ROLE) {
        require(account != address(0), "Invalid address");
        require(role != ADMIN_ROLE || account != msg.sender, "Cannot revoke own admin role");

        revokeRole(role, account);

        // Remove from role members
        _removeFromRoleMembers(role, account);
        _removeRoleFromProfile(account, role);
    }

    /**
     * @dev Deactivate a user
     * @param account Address to deactivate
     */
    function deactivateUser(address account) external onlyRole(ADMIN_ROLE) {
        require(account != address(0), "Invalid address");
        require(account != msg.sender, "Cannot deactivate yourself");
        require(userProfiles[account].isActive, "User already inactive");

        userProfiles[account].isActive = false;

        // Revoke all roles except ADMIN_ROLE from the user
        bytes32[] memory roles = userProfiles[account].roles;
        for (uint i = 0; i < roles.length; i++) {
            if (roles[i] != ADMIN_ROLE) {
                revokeRole(roles[i], account);
            }
        }

        emit UserDeactivated(account, msg.sender);
    }

    /**
     * @dev Activate a user
     * @param account Address to activate
     */
    function activateUser(address account) external onlyRole(ADMIN_ROLE) {
        require(account != address(0), "Invalid address");
        require(!userProfiles[account].isActive, "User already active");

        userProfiles[account].isActive = true;

        emit UserActivated(account, msg.sender);
    }

    /**
     * @dev Get all members of a role
     * @param role Role to query
     * @return Array of addresses with the role
     */
    function getRoleMembers(bytes32 role) external view returns (address[] memory) {
        return _roleMembers[role];
    }

    /**
     * @dev Get user profile
     * @param account Address to query
     * @return UserProfile struct
     */
    function getUserProfile(address account) external view returns (UserProfile memory) {
        return userProfiles[account];
    }

    /**
     * @dev Get all registered users
     * @return Array of user addresses
     */
    function getAllUsers() external view returns (address[] memory) {
        return _allUsers;
    }

    /**
     * @dev Get user roles
     * @param account Address to query
     * @return Array of role hashes
     */
    function getUserRoles(address account) external view returns (bytes32[] memory) {
        return userProfiles[account].roles;
    }

    /**
     * @dev Check if an address has any role
     * @param account Address to check
     * @return bool indicating if user has any role
     */
    function hasAnyRole(address account) external view returns (bool) {
        return userProfiles[account].roles.length > 0;
    }

    /**
     * @dev Get role name as string
     * @param role Role hash
     * @return String representation of role
     */
    function getRoleName(bytes32 role) external pure returns (string memory) {
        if (role == ADMIN_ROLE) return "ADMIN";
        if (role == FACTORY_ROLE) return "FACTORY";
        if (role == WAREHOUSE_ROLE) return "WAREHOUSE";
        if (role == DRIVER_ROLE) return "DRIVER";
        if (role == DISTRIBUTOR_ROLE) return "DISTRIBUTOR";
        if (role == RETAILER_ROLE) return "RETAILER";
        if (role == UPGRADER_ROLE) return "UPGRADER";
        return "UNKNOWN";
    }

    /**
     * @dev Check if a role is valid
     * @param role Role to check
     * @return bool indicating if role is valid
     */
    function _isValidRole(bytes32 role) private pure returns (bool) {
        return role == ADMIN_ROLE ||
               role == FACTORY_ROLE ||
               role == WAREHOUSE_ROLE ||
               role == DRIVER_ROLE ||
               role == DISTRIBUTOR_ROLE ||
               role == RETAILER_ROLE ||
               role == UPGRADER_ROLE;
    }

    /**
     * @dev Remove address from role members array
     * @param role Role to remove from
     * @param account Address to remove
     */
    function _removeFromRoleMembers(bytes32 role, address account) private {
        address[] storage members = _roleMembers[role];
        for (uint i = 0; i < members.length; i++) {
            if (members[i] == account) {
                members[i] = members[members.length - 1];
                members.pop();
                break;
            }
        }
    }

    /**
     * @dev Remove role from user profile
     * @param account User address
     * @param role Role to remove
     */
    function _removeRoleFromProfile(address account, bytes32 role) private {
        bytes32[] storage roles = userProfiles[account].roles;
        for (uint i = 0; i < roles.length; i++) {
            if (roles[i] == role) {
                roles[i] = roles[roles.length - 1];
                roles.pop();
                break;
            }
        }
    }

    /**
     * @dev Authorize upgrade (UUPS pattern)
     * @param newImplementation Address of new implementation
     */
    function _authorizeUpgrade(address newImplementation) internal override onlyRole(UPGRADER_ROLE) {}
}
