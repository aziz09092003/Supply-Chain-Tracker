const { expect } = require("chai");
const { ethers, upgrades } = require("hardhat");

describe("TrustChainCore", function () {
  let trustChainCore;
  let rolesManager;
  let admin, factory, warehouse, driver, distributor, retailer, customer;
  
  const ADMIN_ROLE = ethers.keccak256(ethers.toUtf8Bytes("ADMIN_ROLE"));
  const FACTORY_ROLE = ethers.keccak256(ethers.toUtf8Bytes("FACTORY_ROLE"));
  const WAREHOUSE_ROLE = ethers.keccak256(ethers.toUtf8Bytes("WAREHOUSE_ROLE"));
  const DRIVER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("DRIVER_ROLE"));
  const DISTRIBUTOR_ROLE = ethers.keccak256(ethers.toUtf8Bytes("DISTRIBUTOR_ROLE"));
  const RETAILER_ROLE = ethers.keccak256(ethers.toUtf8Bytes("RETAILER_ROLE"));

  beforeEach(async function () {
    [admin, factory, warehouse, driver, distributor, retailer, customer] = await ethers.getSigners();

    // Deploy RolesManager
    const RolesManager = await ethers.getContractFactory("RolesManager");
    rolesManager = await upgrades.deployProxy(
      RolesManager,
      [admin.address],
      { initializer: "initialize", kind: "uups" }
    );
    await rolesManager.waitForDeployment();

    // Deploy TrustChainCore
    const TrustChainCore = await ethers.getContractFactory("TrustChainCore");
    trustChainCore = await upgrades.deployProxy(
      TrustChainCore,
      [admin.address],
      { initializer: "initialize", kind: "uups" }
    );
    await trustChainCore.waitForDeployment();

    // Grant roles
    await trustChainCore.connect(admin).grantRole(FACTORY_ROLE, factory.address);
    await trustChainCore.connect(admin).grantRole(WAREHOUSE_ROLE, warehouse.address);
    await trustChainCore.connect(admin).grantRole(DRIVER_ROLE, driver.address);
    await trustChainCore.connect(admin).grantRole(DISTRIBUTOR_ROLE, distributor.address);
    await trustChainCore.connect(admin).grantRole(RETAILER_ROLE, retailer.address);
  });

  describe("Deployment", function () {
    it("Should set the correct admin", async function () {
      expect(await trustChainCore.hasRole(ADMIN_ROLE, admin.address)).to.be.true;
    });

    it("Should grant factory role correctly", async function () {
      expect(await trustChainCore.hasRole(FACTORY_ROLE, factory.address)).to.be.true;
    });
  });

  describe("Shipment Creation", function () {
    it("Should create a shipment successfully", async function () {
      const tx = await trustChainCore.connect(factory).createShipment(
        "SKU-001",
        100,
        "ipfs://QmTest123"
      );
      
      await expect(tx)
        .to.emit(trustChainCore, "ShipmentCreated")
        .withArgs(0, "SKU-001", 100, factory.address, "ipfs://QmTest123");

      const shipment = await trustChainCore.getShipment(0);
      expect(shipment.sku).to.equal("SKU-001");
      expect(shipment.quantity).to.equal(100);
      expect(shipment.status).to.equal(0); // Status.Created
    });

    it("Should fail if non-factory tries to create shipment", async function () {
      await expect(
        trustChainCore.connect(customer).createShipment("SKU-001", 100, "ipfs://QmTest123")
      ).to.be.reverted;
    });

    it("Should fail with empty SKU", async function () {
      await expect(
        trustChainCore.connect(factory).createShipment("", 100, "ipfs://QmTest123")
      ).to.be.revertedWith("SKU cannot be empty");
    });

    it("Should fail with zero quantity", async function () {
      await expect(
        trustChainCore.connect(factory).createShipment("SKU-001", 0, "ipfs://QmTest123")
      ).to.be.revertedWith("Quantity must be greater than 0");
    });
  });

  describe("Status Updates", function () {
    let shipmentId;

    beforeEach(async function () {
      const tx = await trustChainCore.connect(factory).createShipment(
        "SKU-001",
        100,
        "ipfs://QmTest123"
      );
      const receipt = await tx.wait();
      shipmentId = 0;
    });

    it("Should update status from Created to Stored by Warehouse", async function () {
      await expect(
        trustChainCore.connect(warehouse).updateStatus(shipmentId, 1, "ipfs://stored")
      ).to.emit(trustChainCore, "StatusUpdated");

      const shipment = await trustChainCore.getShipment(shipmentId);
      expect(shipment.status).to.equal(1); // Status.Stored
    });

    it("Should update status from Stored to InTransit by Driver", async function () {
      await trustChainCore.connect(warehouse).updateStatus(shipmentId, 1, "ipfs://stored");
      
      await expect(
        trustChainCore.connect(driver).updateStatus(shipmentId, 2, "ipfs://transit")
      ).to.emit(trustChainCore, "StatusUpdated");

      const shipment = await trustChainCore.getShipment(shipmentId);
      expect(shipment.status).to.equal(2); // Status.InTransit
    });

    it("Should fail if unauthorized role tries to update", async function () {
      await expect(
        trustChainCore.connect(customer).updateStatus(shipmentId, 1, "ipfs://test")
      ).to.be.reverted;
    });
  });

  describe("Shipment Transfer", function () {
    let shipmentId;

    beforeEach(async function () {
      await trustChainCore.connect(factory).createShipment(
        "SKU-001",
        100,
        "ipfs://QmTest123"
      );
      shipmentId = 0;
    });

    it("Should transfer shipment ownership", async function () {
      await expect(
        trustChainCore.connect(factory).transferShipment(shipmentId, warehouse.address)
      ).to.emit(trustChainCore, "OwnershipTransferred")
        .withArgs(shipmentId, factory.address, warehouse.address);

      expect(await trustChainCore.ownerOf(shipmentId)).to.equal(warehouse.address);
    });

    it("Should fail if non-owner tries to transfer", async function () {
      await expect(
        trustChainCore.connect(customer).transferShipment(shipmentId, warehouse.address)
      ).to.be.revertedWith("Not the shipment owner");
    });
  });

  describe("Disputes", function () {
    let shipmentId;

    beforeEach(async function () {
      await trustChainCore.connect(factory).createShipment(
        "SKU-001",
        100,
        "ipfs://QmTest123"
      );
      shipmentId = 0;
    });

    it("Should flag a dispute", async function () {
      await expect(
        trustChainCore.connect(warehouse).flagDispute(shipmentId, "Damaged goods")
      ).to.emit(trustChainCore, "DisputeFlagged");

      const disputes = await trustChainCore.getDisputes(shipmentId);
      expect(disputes.length).to.equal(1);
      expect(disputes[0].reason).to.equal("Damaged goods");
      expect(disputes[0].resolved).to.be.false;
    });

    it("Should resolve dispute by admin", async function () {
      await trustChainCore.connect(warehouse).flagDispute(shipmentId, "Damaged goods");
      
      await expect(
        trustChainCore.connect(admin).resolveDispute(shipmentId, 0)
      ).to.emit(trustChainCore, "DisputeResolved");

      const disputes = await trustChainCore.getDisputes(shipmentId);
      expect(disputes[0].resolved).to.be.true;
    });

    it("Should fail if non-admin tries to resolve dispute", async function () {
      await trustChainCore.connect(warehouse).flagDispute(shipmentId, "Damaged goods");
      
      await expect(
        trustChainCore.connect(customer).resolveDispute(shipmentId, 0)
      ).to.be.reverted;
    });
  });

  describe("Recalls", function () {
    let shipmentId;

    beforeEach(async function () {
      await trustChainCore.connect(factory).createShipment(
        "SKU-001",
        100,
        "ipfs://QmTest123"
      );
      shipmentId = 0;
    });

    it("Should recall shipment by admin", async function () {
      await expect(
        trustChainCore.connect(admin).recallShipment(shipmentId, "Safety issue")
      ).to.emit(trustChainCore, "ShipmentRecalled");

      const shipment = await trustChainCore.getShipment(shipmentId);
      expect(shipment.isRecalled).to.be.true;
      expect(shipment.status).to.equal(6); // Status.Recalled
    });

    it("Should prevent status updates on recalled shipment", async function () {
      await trustChainCore.connect(admin).recallShipment(shipmentId, "Safety issue");
      
      await expect(
        trustChainCore.connect(warehouse).updateStatus(shipmentId, 1, "ipfs://test")
      ).to.be.revertedWith("Shipment has been recalled");
    });

    it("Should fail if non-admin tries to recall", async function () {
      await expect(
        trustChainCore.connect(factory).recallShipment(shipmentId, "Safety issue")
      ).to.be.reverted;
    });
  });

  describe("History Tracking", function () {
    let shipmentId;

    beforeEach(async function () {
      await trustChainCore.connect(factory).createShipment(
        "SKU-001",
        100,
        "ipfs://QmTest123"
      );
      shipmentId = 0;
    });

    it("Should track full history", async function () {
      await trustChainCore.connect(warehouse).updateStatus(shipmentId, 1, "ipfs://stored");
      await trustChainCore.connect(driver).updateStatus(shipmentId, 2, "ipfs://transit");
      
      const history = await trustChainCore.getFullHistory(shipmentId);
      expect(history.length).to.equal(3); // Initial + 2 updates
      expect(history[0]).to.equal("ipfs://QmTest123");
      expect(history[1]).to.equal("ipfs://stored");
      expect(history[2]).to.equal("ipfs://transit");
    });
  });

  describe("Query Functions", function () {
    beforeEach(async function () {
      await trustChainCore.connect(factory).createShipment("SKU-001", 100, "ipfs://1");
      await trustChainCore.connect(factory).createShipment("SKU-001", 50, "ipfs://2");
      await trustChainCore.connect(factory).createShipment("SKU-002", 75, "ipfs://3");
    });

    it("Should get shipments by user", async function () {
      const shipments = await trustChainCore.getShipmentsByUser(factory.address);
      expect(shipments.length).to.equal(3);
    });

    it("Should get shipments by SKU", async function () {
      const shipments = await trustChainCore.getShipmentsBySKU("SKU-001");
      expect(shipments.length).to.equal(2);
    });
  });

  describe("Pause Functionality", function () {
    it("Should pause and unpause contract", async function () {
      await trustChainCore.connect(admin).pause();
      
      await expect(
        trustChainCore.connect(factory).createShipment("SKU-001", 100, "ipfs://test")
      ).to.be.reverted;

      await trustChainCore.connect(admin).unpause();
      
      await expect(
        trustChainCore.connect(factory).createShipment("SKU-001", 100, "ipfs://test")
      ).to.not.be.reverted;
    });
  });
});
