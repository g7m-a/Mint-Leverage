# 部署指南

## 前置准备

1. **安装 Node.js** (>= 16.0.0)
2. **安装 MetaMask** 浏览器扩展
3. **获取 Sepolia 测试 ETH**

## 步骤 1: 安装依赖

```bash
# 安装合约依赖
cd contracts
npm install

# 安装前端依赖
cd ../frontend
npm install
```

## 步骤 2: 配置环境变量

在 `contracts/` 目录下创建 `.env` 文件：

```env
SEPOLIA_RPC_URL=https://rpc.sepolia.org
PRIVATE_KEY=你的私钥（不要包含0x前缀）
```

**⚠️ 重要：**
- 私钥用于部署合约，请使用测试账户的私钥
- 不要将 `.env` 文件提交到 Git
- 确保账户有足够的 Sepolia ETH 用于支付 gas 费

## 步骤 3: 部署智能合约

```bash
cd contracts
npm run deploy
```

部署成功后会输出类似：

```
开始部署 MintLeverage 合约...
MintLeverage 合约已部署到: 0x1234567890abcdef1234567890abcdef12345678
网络: sepolia

请将合约地址保存到前端配置文件中！
```

## 步骤 4: 配置前端合约地址

有两种方式配置合约地址：

### 方式 1: 修改配置文件

编辑 `frontend/src/config.js`：

```javascript
export const CONTRACT_ADDRESS = "0x你的合约地址";
```

### 方式 2: 使用环境变量（推荐）

在 `frontend/` 目录下创建 `.env.local` 文件：

```env
VITE_CONTRACT_ADDRESS=0x你的合约地址
```

## 步骤 5: 启动前端

```bash
cd frontend
npm run dev
```

前端将在 `http://localhost:3000` 启动。

## 步骤 6: 测试游戏

1. 打开浏览器访问 `http://localhost:3000`
2. 点击 "Connect Wallet" 连接 MetaMask
3. 确保 MetaMask 已切换到 Sepolia 测试网
4. 如果没有 Sepolia ETH，访问 [PK910 Faucet](https://sepolia-faucet.pk910.de/) 获取
5. 开始游戏！

## 常见问题

### Q: 部署失败，提示 "insufficient funds"
A: 确保部署账户有足够的 Sepolia ETH 支付 gas 费。

### Q: 前端无法连接合约
A: 检查：
- 合约地址是否正确配置
- MetaMask 是否切换到 Sepolia 网络
- 合约是否已成功部署

### Q: 游戏失败，提示 "Insufficient contract balance"
A: 合约需要先有足够的 ETH 才能支付获胜奖励。可以通过以下方式充值：
- 直接向合约地址转账 ETH
- 或者修改合约添加充值函数

## 合约验证（可选）

如果需要验证合约代码，可以使用 Hardhat 的验证插件：

```bash
cd contracts
npx hardhat verify --network sepolia 合约地址
```

## 生产环境注意事项

1. **随机数安全性**：当前使用链上伪随机数，生产环境建议使用 Chainlink VRF
2. **合约审计**：部署到主网前请进行专业安全审计
3. **访问控制**：添加管理员功能管理合约
4. **Gas 优化**：优化合约代码减少 gas 消耗
