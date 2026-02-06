const blockchainService = require('../services/blockchainService');

// Get user profile
exports.getUserProfile = async (req, res, next) => {
  try {
    const { address } = req.params;
    const profile = await blockchainService.getUserProfile(address);
    
    res.json({
      success: true,
      data: profile
    });
  } catch (error) {
    next(error);
  }
};

// Get user roles
exports.getUserRoles = async (req, res, next) => {
  try {
    const { address } = req.params;
    const roles = await blockchainService.getUserRoles(address);
    
    res.json({
      success: true,
      data: roles
    });
  } catch (error) {
    next(error);
  }
};

// Get all users (admin only)
exports.getAllUsers = async (req, res, next) => {
  try {
    // This should query from database cache in production
    res.json({
      success: true,
      message: 'Query users from database cache',
      data: []
    });
  } catch (error) {
    next(error);
  }
};

// Register user
exports.registerUser = async (req, res, next) => {
  try {
    const { address, name, email, organizationName } = req.body;
    
    res.json({
      success: true,
      message: 'Use frontend with admin wallet to register user on blockchain',
      data: {
        address,
        name,
        email,
        organizationName
      }
    });
  } catch (error) {
    next(error);
  }
};

// Grant role to user
exports.grantRole = async (req, res, next) => {
  try {
    const { address } = req.params;
    const { role } = req.body;
    
    res.json({
      success: true,
      message: 'Use frontend with admin wallet to grant role on blockchain',
      data: {
        address,
        role
      }
    });
  } catch (error) {
    next(error);
  }
};

// Revoke role from user
exports.revokeRole = async (req, res, next) => {
  try {
    const { address } = req.params;
    const { role } = req.body;
    
    res.json({
      success: true,
      message: 'Use frontend with admin wallet to revoke role on blockchain',
      data: {
        address,
        role
      }
    });
  } catch (error) {
    next(error);
  }
};

// Deactivate user
exports.deactivateUser = async (req, res, next) => {
  try {
    const { address } = req.params;
    
    res.json({
      success: true,
      message: 'Use frontend with admin wallet to deactivate user on blockchain',
      data: {
        address
      }
    });
  } catch (error) {
    next(error);
  }
};

// Activate user
exports.activateUser = async (req, res, next) => {
  try {
    const { address } = req.params;
    
    res.json({
      success: true,
      message: 'Use frontend with admin wallet to activate user on blockchain',
      data: {
        address
      }
    });
  } catch (error) {
    next(error);
  }
};
