require("dotenv").config();
const { ethers } = require("ethers");

// 测试多个 RPC 节点（按优先级排序）
const rpcUrls = [
  process.env.SEPOLIA_RPC_URL, // 优先使用用户配置的
  "https://ethereum-sepolia-rpc.publicnode.com",
  "https://sepolia.drpc.org",
  "https://rpc2.sepolia.org",
  "https://rpc.sepolia.org",
  "https://sepolia.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161", // 公共 Infura 节点
].filter(Boolean);

async function testRpc(url, index) {
  try {
    console.log(`\n测试节点 ${index + 1}: ${url}`);
    const provider = new ethers.JsonRpcProvider(url, {
      name: "sepolia",
      chainId: 11155111,
    });
    
    // 使用 Promise.race 实现超时
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error("连接超时（10秒）")), 10000);
    });
    
    const blockNumberPromise = provider.getBlockNumber();
    const blockNumber = await Promise.race([blockNumberPromise, timeoutPromise]);
    
    const network = await provider.getNetwork();
    console.log(`✅ 连接成功！`);
    console.log(`   Chain ID: ${network.chainId}`);
    console.log(`   当前区块: ${blockNumber}`);
    
    return { url, success: true, blockNumber };
  } catch (error) {
    console.log(`❌ 连接失败: ${error.message}`);
    return { url, success: false, error: error.message };
  }
}

async function main() {
  console.log("正在测试 Sepolia RPC 节点...\n");
  console.log(`共 ${rpcUrls.length} 个节点待测试\n`);
  
  const results = [];
  for (let i = 0; i < rpcUrls.length; i++) {
    const result = await testRpc(rpcUrls[i], i);
    results.push(result);
    // 如果找到可用的节点，可以选择继续测试或停止
    // 这里继续测试所有节点以找到最快的
  }
  
  console.log("\n" + "=".repeat(60));
  console.log("测试结果汇总：");
  console.log("=".repeat(60));
  
  const successful = results.filter(r => r.success);
  if (successful.length > 0) {
    console.log("\n✅ 可用的 RPC 节点：");
    successful.forEach((r, i) => {
      console.log(`\n${i + 1}. ${r.url}`);
      console.log(`   区块号: ${r.blockNumber}`);
    });
    
    console.log("\n💡 建议：");
    console.log(`在 .env 文件中设置：`);
    console.log(`SEPOLIA_RPC_URL=${successful[0].url}`);
  } else {
    console.log("\n❌ 所有 RPC 节点都不可用！");
    console.log("\n建议：");
    console.log("1. 检查网络连接");
    console.log("2. 注册 Alchemy (https://www.alchemy.com/) 或 Infura (https://www.infura.io/)");
    console.log("3. 使用他们的免费 API 作为 RPC 节点");
  }
}

main()
  .then(() => {
    console.log("\n测试完成！");
    process.exit(0);
  })
  .catch((error) => {
    console.error("\n测试过程中发生错误:", error.message);
    process.exit(1);
  });
