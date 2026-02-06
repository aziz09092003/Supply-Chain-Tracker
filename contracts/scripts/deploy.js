const { ethers, upgrades } = require("hardhat");

async function main() {
  console.log("Starting deployment...\n");

  // Get deployer account
  const [deployer] = await ethers.getSigners();
  console.log("Deploying contracts with account:", deployer.address);
  console.log("Account balance:", (await ethers.provider.getBalance(deployer.address)).toString(), "\n");

  // Deploy RolesManager
  console.log("Deploying RolesManager...");
  const RolesManager = await ethers.getContractFactory("RolesManager");
  const rolesManager = await upgrades.deployProxy(
    RolesManager,
    [deployer.address],
    { initializer: "initialize", kind: "uups" }
  );
  await rolesManager.waitForDeployment();
  const rolesManagerAddress = await rolesManager.getAddress();
  console.log("RolesManager deployed to:", rolesManagerAddress);

  // Deploy TrustChainCore
  console.log("\nDeploying TrustChainCore...");
  const TrustChainCore = await ethers.getContractFactory("TrustChainCore");
  const trustChainCore = await upgrades.deployProxy(
    TrustChainCore,
    [deployer.address],
    { initializer: "initialize", kind: "uups" }
  );
  await trustChainCore.waitForDeployment();
  const trustChainCoreAddress = await trustChainCore.getAddress();
  console.log("TrustChainCore deployed to:", trustChainCoreAddress);

  // Save deployment info
  const fs = require("fs");
  const deploymentInfo = {
    network: hre.network.name,
    deployer: deployer.address,
    timestamp: new Date().toISOString(),
    contracts: {
      RolesManager: rolesManagerAddress,
      TrustChainCore: trustChainCoreAddress
    }
  };

  const deploymentsDir = "./deployments";
  if (!fs.existsSync(deploymentsDir)) {
    fs.mkdirSync(deploymentsDir);
  }

  fs.writeFileSync(
    `${deploymentsDir}/${hre.network.name}.json`,
    JSON.stringify(deploymentInfo, null, 2)
  );

  console.log("\n✅ Deployment completed successfully!");
  console.log("\nDeployment info saved to:", `${deploymentsDir}/${hre.network.name}.json`);
  
  // Wait for block confirmations on testnets/mainnet
  if (hre.network.name !== "hardhat" && hre.network.name !== "localhost") {
    console.log("\nWaiting for block confirmations...");
    await rolesManager.deploymentTransaction().wait(5);
    await trustChainCore.deploymentTransaction().wait(5);
    console.log("Block confirmations completed.");
  }

  console.log("\n📝 To verify contracts on Polygonscan:");
  console.log(`npx hardhat verify --network ${hre.network.name} ${rolesManagerAddress}`);
  console.log(`npx hardhat verify --network ${hre.network.name} ${trustChainCoreAddress}`);
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
