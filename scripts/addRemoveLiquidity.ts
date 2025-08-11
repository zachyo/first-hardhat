import * as helpers from "@nomicfoundation/hardhat-network-helpers";
import { ethers } from "hardhat";

async function main() {
  // EOA
  const assetHolder = "0xf584f8728b874a6a5c7a8d4d387c9aae9172d621";
  // CA
  const usdcAddress = "0xA0b86991c6218b36c1d19D4a2e9Eb0cE3606eB48";
  const daiAddress = "0x6B175474E89094C44Da98b954EedeAC495271d0F";
  const uniRouter = "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D";
  const poolAddress = "0xAE461cA67B15dc8dc81CE7615e0320dA1A9aB8D5";

  //   tell hardhat to impersonate account
  await helpers.impersonateAccount(assetHolder);
  //   then get signer for the account
  const impersonatorSigner = await ethers.getSigner(assetHolder);

  // contract instances
  const dai_contract = await ethers.getContractAt("IERC20", daiAddress);
  const usdc_contract = await ethers.getContractAt("IERC20", usdcAddress);
  const router_contract = await ethers.getContractAt(
    "IUniswapV2Router02",
    uniRouter
  );
  const pool_contract = await ethers.getContractAt(
    "IUniswapV2Pair",
    poolAddress
  );

  //   get initial balances
  const intial_usdc_balance = await usdc_contract.balanceOf(assetHolder);
  const intial_dai_balance = await dai_contract.balanceOf(assetHolder);
  const intial_pool_usdc_balance = await usdc_contract.balanceOf(poolAddress);
  const intial_pool_dai_balance = await dai_contract.balanceOf(poolAddress);

  const initial_pool_balance_of_user = await pool_contract.balanceOf(
    assetHolder
  );

  console.log(
    "################### Initial Balance Info ###########################"
  );

  console.log(
    "impersonator usdc balance",
    ethers.formatUnits(intial_usdc_balance, 6)
  );
  console.log(
    "impersonator dai balance",
    ethers.formatUnits(intial_dai_balance, 18)
  );
  console.log(
    "pool usdc balance",
    ethers.formatUnits(intial_pool_usdc_balance, 6)
  );
  console.log(
    "pool dai balance",
    ethers.formatUnits(intial_pool_dai_balance, 18)
  );
  console.log(
    "impersonator pool balance",
    ethers.formatUnits(initial_pool_balance_of_user, 6)
  );

  //   addliquidity
  console.log("Adding liquidity....");
  const USDCAmount = ethers.parseUnits("50000", 6);
  const DAIAmount = ethers.parseUnits("50000", 18);
  const minUSDCAmount = ethers.parseUnits("40000", 6);
  const minDAIAmount = ethers.parseUnits("40000", 18);

  //   approve tokens to be spent
  const approveUsdc = await usdc_contract
    .connect(impersonatorSigner)
    .approve(router_contract, USDCAmount);
  await approveUsdc.wait();

  const approveDai = await dai_contract
    .connect(impersonatorSigner)
    .approve(router_contract, DAIAmount);
  await approveDai.wait();

  try {
    const deadline = (await helpers.time.latest()) * 60;
    const liqudFn = await router_contract
      .connect(impersonatorSigner)
      .addLiquidity(
        usdcAddress,
        daiAddress,
        USDCAmount,
        DAIAmount,
        minUSDCAmount,
        minDAIAmount,
        // Recipient of the liquidity tokens. initiator
        assetHolder,
        deadline
      );

    const tx = await liqudFn.wait();
    console.log("----------------Added success---------------------");
  } catch (error) {
    console.log("------------------Added failed-------------------");
    console.log(error);
  }
  console.log("Adding liquidity ended....");

  //   get final balances after adding liquidity
  const final_usdc_balance = await usdc_contract.balanceOf(assetHolder);
  const final_dai_balance = await dai_contract.balanceOf(assetHolder);
  const final_pool_usdc_balance = await usdc_contract.balanceOf(poolAddress);
  const final_pool_dai_balance = await dai_contract.balanceOf(poolAddress);

  const final_pool_balance_of_user = await pool_contract.balanceOf(assetHolder);

  console.log(
    "################### After Balance Info ###########################"
  );

  console.log(
    "impersonator usdc balance",
    ethers.formatUnits(final_usdc_balance, 6)
  );
  console.log(
    "impersonator dai balance",
    ethers.formatUnits(final_dai_balance, 18)
  );
  console.log(
    "pool usdc balance",
    ethers.formatUnits(final_pool_usdc_balance, 6)
  );
  console.log(
    "pool dai balance",
    ethers.formatUnits(final_pool_dai_balance, 18)
  );
  console.log(
    "impersonator pool balance",
    ethers.formatUnits(final_pool_balance_of_user, 6)
  );

  console.log("Removing liquidity");
  const approveLP = await pool_contract.connect(impersonatorSigner).approve(router_contract, final_pool_balance_of_user)
  await approveLP.wait()
  try {
    const deadline = (await helpers.time.latest()) * 100;
    const removeLiqFn = await router_contract
      .connect(impersonatorSigner)
      .removeLiquidity(
        usdcAddress,
        daiAddress,
        final_pool_balance_of_user,
        minUSDCAmount,
        minDAIAmount,
        impersonatorSigner,
        deadline
      );

    await removeLiqFn.wait();
  } catch (error) {
    console.log(error);
  }

  const new_final_pool_balance_of_user = await pool_contract.balanceOf(assetHolder);
 console.log(
    "impersonator pool balance",
    ethers.formatUnits(new_final_pool_balance_of_user, 6)
  );
}

main().catch((err) => {
  console.log(err);
  process.exitCode = 1;
});
