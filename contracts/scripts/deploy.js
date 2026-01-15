const hre = require("hardhat");

async function main() {
  console.log("开始部署 MintLeverage 合约...");
  console.log("RPC URL:", hre.network.config.url);
  
  // 检查网络连接
  try {
    const provider = hre.ethers.provider;
    const network = await provider.getNetwork();
    console.log("已连接到网络，Chain ID:", network.chainId.toString());
    
    // 检查账户余额
    const signers = await hre.ethers.getSigners();
    const balance = await provider.getBalance(signers[0].address);
    console.log("部署账户:", signers[0].address);
    console.log("账户余额:", hre.ethers.formatEther(balance), "ETH");
    
    if (balance === 0n) {
      console.warn("\n⚠️  警告：账户余额为 0，无法支付 gas 费！");
      console.log("请先获取 Sepolia 测试 ETH：https://sepolia-faucet.pk910.de/");
    }
  } catch (error) {
    console.error("❌ 网络连接失败:", error.message);
    console.log("\n建议：");
    console.log("1. 检查网络连接");
    console.log("2. 尝试更换 RPC 节点（在 .env 中设置 SEPOLIA_RPC_URL）");
    console.log("3. 使用 Alchemy 或 Infura 的免费 API");
    throw error;
  }

  console.log("\n正在部署合约...");
  const MintLeverage = await hre.ethers.getContractFactory("MintLeverage");
  const mintLeverage = await MintLeverage.deploy();

  console.log("等待交易确认...");
  await mintLeverage.waitForDeployment();

  const address = await mintLeverage.getAddress();
  console.log("\n✅ MintLeverage 合约已部署到:", address);
  console.log("网络:", hre.network.name);
  console.log("\n📝 请将合约地址保存到前端配置文件中！");
  console.log("编辑 frontend/src/config.js，设置：");
  console.log(`export const CONTRACT_ADDRESS = "${address}";`);
  
  // 如果是Sepolia网络，等待更多确认
  if (hre.network.name === "sepolia") {
    console.log("\n等待区块确认...");
    const receipt = await mintLeverage.deploymentTransaction().wait(3);
    console.log("交易哈希:", receipt.hash);
    console.log("区块号:", receipt.blockNumber);
    console.log("\n可以在 Etherscan 查看：");
    console.log(`https://sepolia.etherscan.io/address/${address}`);
  }
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
