import * as helpers from "@nomicfoundation/hardhat-network-helpers";
import hre from "hardhat";

async function main() {
  const AssetHolder = "0xf584f8728b874a6a5c7a8d4d387c9aae9172d621";
  await helpers.impersonateAccount(AssetHolder);
  const impersonatedSigner = await hre.ethers.getSigner(AssetHolder);

  const POF = await hre.ethers.getContractFactory("ProofOfExistence");
  const pof = await POF.deploy();

  await pof.waitForDeployment();
  const deployedAddress = pof.target;
  console.log("Lock deployed to:", deployedAddress);
  const ethBal = await hre.ethers.provider.getBalance(AssetHolder);
  console.log("User Initial ETH Balance:", hre.ethers.formatEther(ethBal));

  const testDoc =
    "This is my original research paper on blockchain scalability solutions, authored by John Doe on December 15, 2024.";

  const testDocBytes = hre.ethers.toUtf8Bytes(testDoc);

  const saveProofAction = await pof
    .connect(impersonatedSigner)
    .saveProof(testDocBytes);
  const tx = await saveProofAction.wait();
  console.log("TX:", tx);

  const verifyProofAction = await pof
    .connect(impersonatedSigner)
    .verify(testDocBytes, 0);

  console.log("TX2:", verifyProofAction);

  const ethNewBal = await hre.ethers.provider.getBalance(AssetHolder);
  const contractNewBal = await hre.ethers.provider.getBalance(deployedAddress);
  console.log("User New ETH Balance:", hre.ethers.formatEther(ethNewBal));
  console.log(
    "Contract New ETH Balance:",
    hre.ethers.formatEther(contractNewBal)
  );

  const transferAction = await impersonatedSigner.sendTransaction({
    to: deployedAddress,
    value: hre.ethers.parseEther("1.0"),
  });
  await transferAction.wait();

  const ethLatestBal = await hre.ethers.provider.getBalance(AssetHolder);
  const contractLatestBal = await hre.ethers.provider.getBalance(
    deployedAddress
  );
  console.log("User latest ETH Balance:", hre.ethers.formatEther(ethLatestBal));
  console.log(
    "Contract Latest ETH Balance:",
    hre.ethers.formatEther(contractLatestBal)
  );
}

main().catch((error) => {
  console.log(error);
  process.exitCode = 1;
});
