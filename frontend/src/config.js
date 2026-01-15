// 合约配置
// 部署合约后，将合约地址填入这里
export const CONTRACT_ADDRESS = import.meta.env.VITE_CONTRACT_ADDRESS || "0x04eCd85Fe8Ed52655405B34C096316d44C514f42";

// Sepolia 测试网配置
export const SEPOLIA_CHAIN_ID = "0xaa36a7"; // 11155111 in hex

// 网络信息
export const NETWORK_CONFIG = {
  chainId: SEPOLIA_CHAIN_ID,
  chainName: "Sepolia",
  nativeCurrency: {
    name: "Ethereum",
    symbol: "ETH",
    decimals: 18,
  },
  rpcUrls: ["https://rpc.sepolia.org"],
  blockExplorerUrls: ["https://sepolia.etherscan.io"],
};
