require("dotenv").config();

console.log("检查环境变量配置...\n");

// 检查私钥
const privateKey = process.env.PRIVATE_KEY;
if (!privateKey) {
  console.error("❌ 错误：未找到 PRIVATE_KEY");
  console.log("\n请在 contracts/.env 文件中添加：");
  console.log("PRIVATE_KEY=你的私钥（不含0x前缀）");
  process.exit(1);
}

// 移除 0x 前缀（如果存在）
const cleanedKey = privateKey.startsWith('0x') ? privateKey.slice(2) : privateKey;

console.log("✅ 找到 PRIVATE_KEY");

// 检查私钥长度
if (cleanedKey.length !== 64) {
  console.error(`❌ 错误：私钥长度不正确！`);
  console.error(`   期望：64 个字符（32 字节）`);
  console.error(`   实际：${cleanedKey.length} 个字符`);
  console.error(`\n当前私钥（前10个字符）：${cleanedKey.substring(0, 10)}...`);
  console.log("\n请检查：");
  console.log("1. 私钥是否完整复制（应该是 64 个十六进制字符）");
  console.log("2. 如果私钥有 0x 前缀，配置会自动处理，但长度应该是 66 个字符");
  process.exit(1);
}

console.log(`✅ 私钥长度正确：${cleanedKey.length} 个字符`);

// 检查 RPC URL
const rpcUrl = process.env.SEPOLIA_RPC_URL || "https://rpc.sepolia.org";
console.log(`✅ RPC URL: ${rpcUrl}`);

console.log("\n✅ 环境变量配置正确！");
console.log("\n下一步：");
console.log("1. 确保账户有足够的 Sepolia ETH（用于支付 gas 费）");
console.log("2. 运行部署命令：npm run deploy");
