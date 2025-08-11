import { loadFixture } from "@nomicfoundation/hardhat-toolbox/network-helpers";
import hre from "hardhat";
import { expect } from "chai";

describe("ProofOfExistence", () => {
  async function deployProofFixture() {
    const [owner, acct1, acct2] = await hre.ethers.getSigners();
    const POF = await hre.ethers.getContractFactory("ProofOfExistence");
    const pof = await POF.deploy();

    const testDoc =
      "This is my original research paper on blockchain scalability solutions, authored by John Doe on December 15, 2024.";

    const testDocBytes = hre.ethers.toUtf8Bytes(testDoc);
    const docHash = hre.ethers.keccak256(testDocBytes);

    // For testing updates
    const updatedDoc =
      "This is my REVISED research paper on blockchain scalability solutions, authored by John Doe, revised on December 20, 2024.";
    const updatedDocBytes = hre.ethers.toUtf8Bytes(updatedDoc);
    const updatedDocHash = hre.ethers.keccak256(updatedDocBytes);

    return {
      owner,
      acct1,
      acct2,
      pof,
      testDocBytes,
      docHash,
      updatedDocBytes,
      updatedDocHash,
    };
  }

  describe("Storing", () => {
    it("should save doc hash", async () => {
      const { pof, testDocBytes } = await loadFixture(deployProofFixture);

    const emptyDocBytes = hre.ethers.toUtf8Bytes("");


      expect(pof.saveProof(emptyDocBytes)).to.be.revertedWithCustomError(pof, "DOCUMENT_IS_EMPTY")
      expect(await pof.saveProof(testDocBytes)).to.emit(pof, "ProofSaved")

      expect((await pof.getAllProofs()).length).to.be.equal(1);

      expect(pof.saveProof(testDocBytes)).to.be.revertedWithCustomError(
        pof,
        "PROOF_ALREADY_EXISTS"
      );
    });

    it("should return proof details", async () => {
      const { pof, testDocBytes, docHash, owner } = await loadFixture(
        deployProofFixture
      );

      await pof.saveProof(testDocBytes);

      expect((await pof.getProof(docHash)).creator).to.be.equal(owner);
      expect((await pof.getProofById(0)).creator).to.be.equal(owner);
      expect((await pof.getProof(docHash)).id).to.be.equal(0);
    });
  });

  describe("Verification", () => {
    it("should check validity", async () => {
      const { pof, testDocBytes, updatedDocBytes } = await loadFixture(
        deployProofFixture
      );

      await pof.saveProof(testDocBytes);
      expect(pof.verify(updatedDocBytes, 32)).to.be.revertedWithCustomError(pof,"ID_DOES_NOT_EXIST")

      const isUpdatedValid = await pof.verify(updatedDocBytes, 0);
      expect(isUpdatedValid).to.be.equal(false);

      const isValid = await pof.verify(testDocBytes, 0);
      expect(isValid).to.be.equal(true);
    });
  });
});
