const { ethers, upgrades } = require("hardhat");

async function main() {
  const [deployer] = await ethers.getSigners();
  
  console.log("Upgrading contracts with account:", deployer.address);

  // Load deployment addresses
  const fs = require("fs");
  const deploymentFile = `./deployments/${hre.network.name}.json`;
  
  if (!fs.existsSync(deploymentFile)) {
    throw new Error(`Deployment file not found: ${deploymentFile}`);
  }

  const deployment = JSON.parse(fs.readFileSync(deploymentFile, "utf8"));

  // Upgrade RolesManager
  console.log("\nUpgrading RolesManager...");
  const RolesManagerV2 = await ethers.getContractFactory("RolesManager");
  const rolesManagerUpgraded = await upgrades.upgradeProxy(
    deployment.contracts.RolesManager,
    RolesManagerV2
  );
  await rolesManagerUpgraded.waitForDeployment();
  console.log("RolesManager upgraded");

  // Upgrade TrustChainCore
  console.log("\nUpgrading TrustChainCore...");
  const TrustChainCoreV2 = await ethers.getContractFactory("TrustChainCore");
  const trustChainCoreUpgraded = await upgrades.upgradeProxy(
    deployment.contracts.TrustChainCore,
    TrustChainCoreV2
  );
  await trustChainCoreUpgraded.waitForDeployment();
  console.log("TrustChainCore upgraded");

  console.log("\n✅ Upgrade completed successfully!");
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
