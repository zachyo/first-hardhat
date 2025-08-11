import * as helpers from "@nomicfoundation/hardhat-network-helpers";
import hre from "hardhat";

async function main() {
    // account holding tokens
  const AssetHolder = "0xf584f8728b874a6a5c7a8d4d387c9aae9172d621";
  // USDC contract Address
  const USDCAddress = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
  // Uniswap Router v2 address
  const UNIRouter = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";
  await helpers.impersonateAccount(AssetHolder);
  const impersonatedSigner = await hre.ethers.getSigner(AssetHolder);

  const USDC = await hre.ethers.getContractAt("IERC20", USDCAddress);
  const router = await hre.ethers.getContractAt(
    "IUniswapV2Router02",
    UNIRouter
  );

  //   const approval = await USDC.connect(impersonatedSigner).approve()
  const USDCAmount = hre.ethers.parseUnits("471000", 6);
  const eth = hre.ethers.parseEther("1");

  const approvalUSDC = await USDC.connect(impersonatedSigner).approve(
    UNIRouter,
    USDCAmount
  );

  await approvalUSDC.wait();

//   const addLiqFn = router.connect(impersonatedSigner).addLiquidityETH(USDCAddress, USDCAmount, USDCAmount,eth, )
}

main().catch((err) => {
  console.log(err);
  process.exitCode = 1;
});
