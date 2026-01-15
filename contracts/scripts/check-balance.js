require("dotenv").config();
const { ethers } = require("ethers");

// 从 .env 获取私钥对应的地址
async function getAddressFromPrivateKey() {
  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey) {
    console.error("❌ 未找到 PRIVATE_KEY 环境变量");
    return null;
  }
  
  const cleanedKey = privateKey.startsWith('0x') ? privateKey.slice(2) : privateKey;
  const wallet = new ethers.Wallet(cleanedKey);
  return wallet.address;
}

async function checkBalance() {
  console.log("正在检查账户余额...\n");
  
  // 获取地址
  const address = await getAddressFromPrivateKey();
  if (!address) {
    process.exit(1);
  }
  
  console.log("账户地址:", address);
  
  // 使用多个 RPC 节点检查
  const rpcUrls = [
    process.env.SEPOLIA_RPC_URL || "https://ethereum-sepolia-rpc.publicnode.com",
    "https://sepolia.drpc.org",
    "https://rpc.sepolia.org",
  ];
  
  for (const rpcUrl of rpcUrls) {
    try {
      console.log(`\n使用 RPC: ${rpcUrl}`);
      const provider = new ethers.JsonRpcProvider(rpcUrl, {
        name: "sepolia",
        chainId: 11155111,
      });
      
      // 检查余额
      const balance = await provider.getBalance(address);
      const balanceEth = ethers.formatEther(balance);
      
      console.log(`✅ 余额: ${balanceEth} ETH`);
      
      // 检查最近的交易
      console.log("\n正在检查最近的交易...");
      try {
        // 获取最近的区块
        const blockNumber = await provider.getBlockNumber();
        console.log(`当前区块: ${blockNumber}`);
        
        // 检查最近 10 个区块中的交易
        let foundTransactions = false;
        for (let i = 0; i < 10; i++) {
          const block = await provider.getBlock(blockNumber - i, true);
          if (block && block.transactions) {
            for (const tx of block.transactions) {
              if (typeof tx === 'object' && tx.to && tx.to.toLowerCase() === address.toLowerCase()) {
                console.log(`\n📥 发现接收交易:`);
                console.log(`   交易哈希: ${tx.hash}`);
                console.log(`   区块: ${block.number}`);
                console.log(`   金额: ${ethers.formatEther(tx.value)} ETH`);
                foundTransactions = true;
              }
            }
          }
        }
        
        if (!foundTransactions) {
          console.log("未发现最近的接收交易");
        }
      } catch (err) {
        console.log("无法检查交易历史:", err.message);
      }
      
      // 如果余额大于 0，显示成功
      if (parseFloat(balanceEth) > 0) {
        console.log("\n✅ 账户有余额，可以开始部署合约了！");
        return;
      } else {
        console.log("\n⚠️  余额仍为 0");
      }
      
      break; // 如果成功获取余额，退出循环
    } catch (error) {
      console.log(`❌ RPC 连接失败: ${error.message}`);
      continue;
    }
  }
  
  console.log("\n" + "=".repeat(60));
  console.log("排查建议：");
  console.log("=".repeat(60));
  console.log("1. 检查挖矿是否完成：");
  console.log("   - PK910: 确保点击了 'Stop & Claim' 按钮");
  console.log("   - 其他水龙头: 确认收到了成功提示");
  console.log("\n2. 等待区块确认：");
  console.log("   - 交易可能需要几分钟才能确认");
  console.log("   - 在 Etherscan 查看交易状态");
  console.log("\n3. 检查 Etherscan：");
  console.log(`   https://sepolia.etherscan.io/address/${address}`);
  console.log("\n4. 刷新 MetaMask：");
  console.log("   - 切换到其他网络再切回 Sepolia");
  console.log("   - 或重启 MetaMask 扩展");
  console.log("\n5. 如果仍无余额，尝试其他水龙头：");
  console.log("   - Alchemy: https://sepoliafaucet.com/");
  console.log("   - Infura: https://www.infura.io/faucet/sepolia");
}

checkBalance()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("错误:", error);
    process.exit(1);
  });
