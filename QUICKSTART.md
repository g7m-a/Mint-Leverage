# 快速开始指南

## 🚀 5 分钟快速启动

### 1. 安装依赖（2分钟）

```bash
# 安装合约依赖
cd contracts
npm install

# 安装前端依赖
cd ../frontend
npm install
```

### 2. 配置并部署合约（2分钟）

在 `contracts/` 目录创建 `.env` 文件：

```env
SEPOLIA_RPC_URL=https://rpc.sepolia.org
PRIVATE_KEY=你的私钥（不含0x）
```

然后部署：

```bash
cd contracts
npm run deploy
```

**复制输出的合约地址！**

### 3. 配置前端（30秒）

编辑 `frontend/src/config.js`，填入合约地址：

```javascript
export const CONTRACT_ADDRESS = "0x你的合约地址";
```

### 4. 启动前端（30秒）

```bash
cd frontend
npm run dev
```

### 5. 开始游戏！

1. 打开浏览器访问 `http://localhost:3000`
2. 连接 MetaMask（确保切换到 Sepolia 测试网）
3. 如果没有测试 ETH，访问 [PK910 Faucet](https://sepolia-faucet.pk910.de/)
4. 开始游戏！

## 📋 检查清单

- [ ] Node.js 已安装（>= 16.0.0）
- [ ] MetaMask 已安装
- [ ] 已切换到 Sepolia 测试网
- [ ] 有 Sepolia 测试 ETH
- [ ] 合约已部署
- [ ] 前端已配置合约地址

## 🎮 游戏玩法

1. **设置投注金额**：输入你想投注的 ETH 数量
2. **调整杠杆**：拖动滑块选择杠杆倍数（1x-100x）
3. **查看胜率**：系统自动计算胜率 = 100 / 杠杆
4. **点击 PULL LEVER**：开始游戏
5. **等待结果**：系统生成随机数（1-100），如果 ≤ 目标数字，你获胜！

## 💡 提示

- **低杠杆（1x-10x）**：高胜率，低收益
- **中杠杆（10x-50x）**：中等风险
- **高杠杆（50x-100x）**：低胜率，高收益

## ❓ 遇到问题？

查看 [README.md](./README.md) 和 [DEPLOY.md](./DEPLOY.md) 获取详细说明。
