import * as helpers from "@nomicfoundation/hardhat-network-helpers";
import { ethers } from "hardhat";

async function main() {
  const assetHolder = "0xf584f8728b874a6a5c7a8d4d387c9aae9172d621";

  // CA for both tokens
  const cvx = "0x4e3FBD56CD56c3e72c1403e103b45Db9da5B9D2B";
  const eigen = "0xec53bF9167f50cDEB3Ae105f56099aaaB9061F83";

  // uniswap router
  const uniRouter = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";

  // contract instances
  const cvx_contract = await ethers.getContractAt("IERC20", cvx);
  const eigen_contract = await ethers.getContractAt("IERC20", eigen);
  const router_contract = await ethers.getContractAt(
    "IUniswapV2Router02",
    uniRouter
  );
  const factory_address = await router_contract.factory();
  const factory_contract = await ethers.getContractAt(
    "IUniswapV2Factory",
    factory_address
  );

  const intial_cvx_balance = await cvx_contract.balanceOf(assetHolder);
  const intial_eigen_balance = await eigen_contract.balanceOf(assetHolder);

  console.log(ethers.formatUnits(intial_cvx_balance, 18))
  console.log(ethers.formatUnits(intial_eigen_balance, 18))

  const pairAddressTx = await factory_contract.createPair(cvx, eigen);
  await pairAddressTx.wait()
  
  const pairAddress = await factory_contract.getPair(cvx, eigen);
  const pairContract = await ethers.getContractAt(
    "IUniswapV2Pair",
    pairAddress
  );

  const pairDecimals = await pairContract.decimals();
  const poolAddressBal = await pairContract.balanceOf(assetHolder)

  console.log(pairAddress)
  console.log("lp bala", ethers.formatUnits(poolAddressBal, pairDecimals))

  //   tell hardhat to impersonate account
  await helpers.impersonateAccount(assetHolder);  
}

main().catch((err) => {
  console.log(err);
  process.exitCode = 1;
});
