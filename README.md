# Mint Leverage - 区块链杠杆游戏

一个基于以太坊 Sepolia 测试网的杠杆游戏 DApp。玩家可以设置杠杆倍数（1x-100x），投注 ETH，通过随机数游戏获得收益。

## 功能特性

- 🎰 连接 MetaMask 钱包
- 💰 设置杠杆倍数（1x-100x）
- 🎲 随机数游戏（1-100）
- 💎 实时奖池显示
- 📊 胜率自动计算（100/杠杆）
- 🎯 实时显示游戏结果

## 项目结构

```
mint-leverage/
├── contracts/          # Solidity 智能合约
│   ├── contracts/
│   │   └── MintLeverage.sol
│   ├── scripts/
│   │   └── deploy.js
│   └── hardhat.config.js
├── frontend/          # React 前端应用
│   ├── src/
│   │   ├── App.jsx
│   │   ├── config.js
│   │   ├── utils/
│   │   │   └── web3.js
│   │   └── abis/
│   │       └── MintLeverage.json
│   └── package.json
└── README.md
```

## 快速开始

### 前置要求

- Node.js >= 16.0.0
- npm 或 yarn
- MetaMask 浏览器扩展
- Sepolia 测试网 ETH（可从 [PK910 Faucet](https://sepolia-faucet.pk910.de/) 获取）

### 1. 安装依赖

```bash
# 安装合约依赖
cd contracts
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 2. 配置环境变量

在 `contracts/` 目录下创建 `.env` 文件：

```env
SEPOLIA_RPC_URL=https://rpc.sepolia.org
PRIVATE_KEY=your_private_key_here
```

**⚠️ 警告：不要将包含私钥的 `.env` 文件提交到 Git！**

### 3. 部署智能合约

```bash
cd contracts
npm run deploy
```

部署成功后，会输出合约地址。将合约地址复制到 `frontend/src/config.js` 中的 `CONTRACT_ADDRESS`。

或者创建 `frontend/.env.local` 文件：

```env
VITE_CONTRACT_ADDRESS=your_contract_address_here
```

### 4. 启动前端

```bash
cd frontend
npm run dev
```

前端将在 `http://localhost:3000` 启动。

## 使用说明

### 1. 连接钱包

1. 确保已安装 MetaMask 并切换到 Sepolia 测试网
2. 点击 "Connect Wallet" 按钮
3. 在 MetaMask 中确认连接

### 2. 获取测试 ETH

如果没有 Sepolia ETH，可以访问以下水龙头：

- [PK910 Faucet](https://sepolia-faucet.pk910.de/) - 推荐新手，无需门槛
- [Google Cloud Faucet](https://www.google.com/search?q=sepolia+faucet) - 快速到账
- [Alchemy Faucet](https://sepoliafaucet.com/) - 需要主网余额验证

### 3. 开始游戏

1. 输入投注金额（ETH）
2. 调整杠杆滑块（1x-100x）
3. 查看胜率和潜在收益
4. 点击 "PULL LEVER" 开始游戏
5. 等待交易确认，查看结果

## 游戏规则

- **杠杆倍数**：1x 到 100x
- **胜率计算**：`胜率 = 100 / 杠杆倍数`（向下取整）
- **目标数字**：等于胜率
- **随机数范围**：1-100
- **获胜条件**：庄家随机数 ≤ 目标数字
- **收益**：投注金额 × 杠杆倍数

### 示例

- 杠杆 2x → 胜率 50% → 目标 ≤ 50
- 杠杆 10x → 胜率 10% → 目标 ≤ 10
- 杠杆 100x → 胜率 1% → 目标 ≤ 1

## 技术栈

### 前端
- React 18
- Vite
- Tailwind CSS
- Ethers.js v6

### 智能合约
- Solidity 0.8.20
- Hardhat
- OpenZeppelin Contracts

### 网络
- Ethereum Sepolia Testnet

## 开发说明

### 编译合约

```bash
cd contracts
npm run compile
```

### 运行测试

```bash
cd contracts
npm test
```

### 构建前端

```bash
cd frontend
npm run build
```

## 安全注意事项

1. **私钥安全**：永远不要将私钥提交到代码仓库
2. **测试环境**：本项目仅用于测试，使用测试网 ETH
3. **随机数**：当前使用链上伪随机数，适合测试环境。生产环境建议使用 Chainlink VRF
4. **合约审计**：部署到主网前请进行专业审计

## 常见问题

### Q: 连接钱包失败？
A: 确保 MetaMask 已安装并切换到 Sepolia 测试网。

### Q: 交易失败？
A: 检查余额是否足够，网络是否正确，以及合约地址是否配置正确。

### Q: 合约地址在哪里配置？
A: 在 `frontend/src/config.js` 或 `frontend/.env.local` 中配置。

## 许可证

MIT License

## 贡献

欢迎提交 Issue 和 Pull Request！
