const blockchainService = require('../services/blockchainService');

// Get contract information
exports.getContractInfo = async (req, res, next) => {
  try {
    res.json({
      success: true,
      data: {
        contracts: blockchainService.contractAddresses,
        network: await blockchainService.getNetworkInfo()
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get transaction status
exports.getTransactionStatus = async (req, res, next) => {
  try {
    const { hash } = req.params;
    const receipt = await blockchainService.getTransactionReceipt(hash);
    
    res.json({
      success: true,
      data: {
        hash,
        status: receipt ? (receipt.status === 1 ? 'success' : 'failed') : 'pending',
        blockNumber: receipt?.blockNumber,
        gasUsed: receipt?.gasUsed?.toString(),
        effectiveGasPrice: receipt?.effectiveGasPrice?.toString()
      }
    });
  } catch (error) {
    next(error);
  }
};

// Estimate gas for transaction
exports.estimateGas = async (req, res, next) => {
  try {
    const gasPrice = await blockchainService.getGasPrice();
    
    res.json({
      success: true,
      data: gasPrice
    });
  } catch (error) {
    next(error);
  }
};

// Get network information
exports.getNetworkInfo = async (req, res, next) => {
  try {
    const networkInfo = await blockchainService.getNetworkInfo();
    
    res.json({
      success: true,
      data: networkInfo
    });
  } catch (error) {
    next(error);
  }
};

// Verify contract deployment
exports.verifyContract = async (req, res, next) => {
  try {
    const { address } = req.params;
    const code = await blockchainService.provider.getCode(address);
    
    res.json({
      success: true,
      data: {
        address,
        isContract: code !== '0x',
        code: code !== '0x' ? 'Contract deployed' : 'No contract at this address'
      }
    });
  } catch (error) {
    next(error);
  }
};
