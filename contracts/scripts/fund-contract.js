const hre = require("hardhat");
require("dotenv").config();

async function main() {
  const CONTRACT_ADDRESS = process.env.CONTRACT_ADDRESS || "0x04eCd85Fe8Ed52655405B34C096316d44C514f42";
  const FUND_AMOUNT = process.env.FUND_AMOUNT || "0.1"; // 默认充值 0.1 ETH

  console.log("向合约充值 ETH...\n");
  console.log("合约地址:", CONTRACT_ADDRESS);
  console.log("充值金额:", FUND_AMOUNT, "ETH\n");

  try {
    const signers = await hre.ethers.getSigners();
    const deployer = signers[0];
    
    console.log("部署账户:", deployer.address);
    
    // 检查账户余额
    const balance = await hre.ethers.provider.getBalance(deployer.address);
    const balanceEth = hre.ethers.formatEther(balance);
    console.log("账户余额:", balanceEth, "ETH");
    
    const fundAmountWei = hre.ethers.parseEther(FUND_AMOUNT);
    
    if (balance < fundAmountWei) {
      console.error("\n❌ 错误：账户余额不足！");
      console.error(`需要: ${FUND_AMOUNT} ETH`);
      console.error(`当前: ${balanceEth} ETH`);
      process.exit(1);
    }

    // 直接向合约地址转账
    console.log("\n正在发送交易...");
    const tx = await deployer.sendTransaction({
      to: CONTRACT_ADDRESS,
      value: fundAmountWei,
    });

    console.log("交易哈希:", tx.hash);
    console.log("等待交易确认...");
    
    const receipt = await tx.wait();
    console.log("\n✅ 充值成功！");
    console.log("区块号:", receipt.blockNumber);
    console.log("Gas 使用:", receipt.gasUsed.toString());
    
    // 检查合约余额
    const contractBalance = await hre.ethers.provider.getBalance(CONTRACT_ADDRESS);
    console.log("\n合约当前余额:", hre.ethers.formatEther(contractBalance), "ETH");
    
    // 检查奖池
    try {
      const contract = await hre.ethers.getContractAt("MintLeverage", CONTRACT_ADDRESS);
      const jackpot = await contract.getJackpot();
      console.log("当前奖池:", hre.ethers.formatEther(jackpot), "ETH");
    } catch (e) {
      console.log("无法读取奖池信息（可能合约地址不正确）");
    }
    
    console.log("\n可以在 Etherscan 查看：");
    console.log(`https://sepolia.etherscan.io/address/${CONTRACT_ADDRESS}`);
    console.log(`https://sepolia.etherscan.io/tx/${tx.hash}`);
    
  } catch (error) {
    console.error("\n❌ 充值失败:", error.message);
    if (error.reason) {
      console.error("原因:", error.reason);
    }
    process.exit(1);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
