require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

// 获取 RPC URL，支持多个备选节点
function getRpcUrl() {
  // 如果环境变量中指定了 RPC URL，优先使用
  if (process.env.SEPOLIA_RPC_URL) {
    return process.env.SEPOLIA_RPC_URL;
  }
  
  // 备选公共 RPC 节点列表（按优先级排序）
  const rpcUrls = [
    "https://ethereum-sepolia-rpc.publicnode.com",
    "https://sepolia.drpc.org",
    "https://rpc.sepolia.org",
    "https://sepolia.infura.io/v3/9aa3d95b3bc440fa88ea12eaa4456161", // 公共 Infura 节点
  ];
  
  // 返回第一个（通常最稳定）
  return rpcUrls[0];
}

// 处理私钥：移除 0x 前缀（如果存在）
function getPrivateKey() {
  const privateKey = process.env.PRIVATE_KEY;
  if (!privateKey) {
    return [];
  }
  // 移除 0x 前缀（如果存在）
  const cleanedKey = privateKey.startsWith('0x') ? privateKey.slice(2) : privateKey;
  // 验证私钥长度（应该是 64 个十六进制字符 = 32 字节）
  if (cleanedKey.length !== 64) {
    console.error(`错误：私钥长度不正确！期望 64 个字符，实际 ${cleanedKey.length} 个字符`);
    console.error('请检查 .env 文件中的 PRIVATE_KEY 是否正确');
    return [];
  }
  return [cleanedKey];
}

/** @type import('hardhat/config').HardhatUserConfig */
module.exports = {
  solidity: {
    version: "0.8.20",
    settings: {
      optimizer: {
        enabled: true,
        runs: 200
      }
    }
  },
  networks: {
    hardhat: {
      chainId: 1337
    },
    sepolia: {
      url: getRpcUrl(),
      accounts: getPrivateKey(),
      chainId: 11155111,
      timeout: 180000, // 180 秒超时
      gas: 2100000,
      gasPrice: 20000000000 // 20 gwei
    }
  },
  paths: {
    sources: "./contracts",
    tests: "./test",
    cache: "./cache",
    artifacts: "./artifacts"
  }
};
