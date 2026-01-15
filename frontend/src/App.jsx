import { useState, useEffect } from 'react';
import { ethers } from 'ethers';
import { connectWallet, getContract, getContractReadOnly, onAccountsChanged, onChainChanged } from './utils/web3';
import { CONTRACT_ADDRESS } from './config';
import './App.css';

function App() {
  const [wallet, setWallet] = useState(null);
  const [jackpot, setJackpot] = useState('0');
  const [wager, setWager] = useState('0.0001');
  const [leverage, setLeverage] = useState(2);
  const [targetNumber, setTargetNumber] = useState(50);
  const [dealerRoll, setDealerRoll] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [lastGameResult, setLastGameResult] = useState(null);

  // 计算胜率和潜在收益
  const winRate = Math.floor(100 / leverage);
  const potentialPayout = parseFloat(wager) * leverage;

  // 连接钱包
  const handleConnectWallet = async () => {
    try {
      setIsLoading(true);
      console.log('开始连接钱包流程...');
      
      // 检查 MetaMask 是否可用
      if (typeof window.ethereum === 'undefined') {
        alert('请先安装 MetaMask 钱包扩展！\n\n下载地址：https://metamask.io/');
        setIsLoading(false);
        return;
      }
      
      // 检查 MetaMask 是否解锁
      try {
        await window.ethereum.request({ method: 'eth_accounts' });
      } catch (e) {
        alert('请先解锁 MetaMask 钱包！');
        setIsLoading(false);
        return;
      }
      
      const walletData = await connectWallet();
      if (walletData) {
        setWallet(walletData);
        await loadJackpot(walletData.provider);
      }
    } catch (error) {
      console.error('连接失败:', error);
      const errorMsg = error.message || '连接钱包失败';
      alert('连接钱包失败: ' + errorMsg + '\n\n请确保：\n1. MetaMask 已安装并解锁\n2. 已切换到 Sepolia 测试网\n3. 网络连接正常');
    } finally {
      setIsLoading(false);
    }
  };

  // 加载奖池
  const loadJackpot = async (provider) => {
    if (!CONTRACT_ADDRESS) {
      console.warn('合约地址未配置');
      return;
    }
    try {
      const contract = getContractReadOnly(provider);
      const jackpotWei = await contract.getJackpot();
      setJackpot(ethers.formatEther(jackpotWei));
    } catch (error) {
      console.error('加载奖池失败:', error);
    }
  };

  // 更新目标数字
  useEffect(() => {
    setTargetNumber(Math.floor(100 / leverage));
  }, [leverage]);

  // 监听账户和网络变化
  useEffect(() => {
    if (!window.ethereum) return;

    const handleAccountsChanged = async (accounts) => {
      if (accounts.length === 0) {
        setWallet(null);
      } else {
        await handleConnectWallet();
      }
    };

    const handleChainChanged = () => {
      window.location.reload();
    };

    onAccountsChanged(handleAccountsChanged);
    onChainChanged(handleChainChanged);

    return () => {
      if (window.ethereum) {
        window.ethereum.removeListener('accountsChanged', handleAccountsChanged);
        window.ethereum.removeListener('chainChanged', handleChainChanged);
      }
    };
  }, []);

  // 定期更新奖池
  useEffect(() => {
    if (!wallet) return;
    
    const interval = setInterval(() => {
      loadJackpot(wallet.provider);
    }, 5000);

    return () => clearInterval(interval);
  }, [wallet]);

  // 开始游戏
  const handlePullLever = async () => {
    if (!wallet) {
      alert('请先连接钱包！');
      return;
    }

    if (!CONTRACT_ADDRESS) {
      alert('合约地址未配置！请先部署合约。');
      return;
    }

    const wagerWei = ethers.parseEther(wager);
    const balance = await wallet.provider.getBalance(wallet.address);
    
    if (balance < wagerWei) {
      alert('余额不足！');
      return;
    }

    try {
      setIsLoading(true);
      setDealerRoll(null);
      setLastGameResult(null);

      const contract = getContract(wallet.signer);
      
      // 发送交易
      const tx = await contract.pullLever(leverage, {
        value: wagerWei,
      });

      // 等待交易确认
      const receipt = await tx.wait();
      
      // 从事件中获取游戏结果
      const gameFinishedEvent = receipt.logs.find(
        log => {
          try {
            const parsed = contract.interface.parseLog(log);
            return parsed.name === 'GameFinished';
          } catch {
            return false;
          }
        }
      );

      if (gameFinishedEvent) {
        const parsed = contract.interface.parseLog(gameFinishedEvent);
        const isWon = parsed.args.isWon;
        const roll = parsed.args.dealerRoll.toString();
        
        setDealerRoll(roll);
        setLastGameResult(isWon);
        
        // 更新余额和奖池
        const newBalance = await wallet.provider.getBalance(wallet.address);
        setWallet({ ...wallet, balance: ethers.formatEther(newBalance) });
        await loadJackpot(wallet.provider);
      }
    } catch (error) {
      console.error('游戏失败:', error);
      if (error.reason) {
        alert('游戏失败: ' + error.reason);
      } else {
        alert('游戏失败: ' + error.message);
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-blue-900 to-indigo-900 text-white">
      {/* 顶部导航栏 */}
      <nav className="bg-black bg-opacity-50 p-4">
        <div className="container mx-auto flex justify-between items-center">
          <div className="text-2xl font-bold font-retro text-yellow-400">
            🎰 Golden Chip
          </div>
          <div className="text-lg font-semibold">
            JACKPOT: {parseFloat(jackpot).toFixed(4)} ETH
          </div>
          {wallet ? (
            <div className="flex items-center gap-4">
              <div className="text-sm">
                {wallet.address.slice(0, 6)}...{wallet.address.slice(-4)}
              </div>
              <div className="text-sm">
                {parseFloat(wallet.balance).toFixed(4)} ETH
              </div>
            </div>
          ) : (
            <button
              onClick={handleConnectWallet}
              disabled={isLoading}
              className="bg-gradient-to-r from-yellow-400 to-yellow-600 hover:from-yellow-500 hover:to-yellow-700 text-black font-bold py-2 px-6 rounded-lg transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            >
              {isLoading ? (
                <span className="flex items-center gap-2">
                  <span className="animate-spin">⏳</span>
                  连接中...请检查 MetaMask
                </span>
              ) : (
                'Connect Wallet'
              )}
            </button>
          )}
        </div>
      </nav>

      <div className="container mx-auto px-4 py-8">
        <div className="max-w-4xl mx-auto">
          {/* 游戏规则 */}
          <div className="bg-black bg-opacity-60 rounded-lg p-6 mb-6 border-2 border-yellow-400">
            <h2 className="text-2xl font-bold mb-4 text-yellow-400">GAME MECHANICS</h2>
            <p className="text-lg font-semibold mb-3">High Risk, High Reward:</p>
            <ul className="list-disc list-inside space-y-2 text-gray-200">
              <li>Set Leverage (1x - 100x).</li>
              <li><strong>Win Rate = 100 / Leverage.</strong></li>
              <li>You get a "Target Number".</li>
              <li>Dealer rolls 1-100. If <strong>Result ≤ Target</strong>, you win!</li>
            </ul>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            {/* 实时结果 */}
            <div className="bg-black bg-opacity-60 rounded-lg p-6 border-2 border-yellow-400">
              <h3 className="text-xl font-bold mb-4 text-center text-yellow-400">- LIVE DRAW -</h3>
              <div className="grid grid-cols-2 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-sm text-gray-400 mb-2">YOUR TARGET</div>
                  <div className="text-4xl font-bold text-green-400">≤ {targetNumber}</div>
                </div>
                <div className="text-center">
                  <div className="text-sm text-gray-400 mb-2">DEALER ROLL</div>
                  <div className="text-4xl font-bold text-red-400">
                    {dealerRoll !== null ? dealerRoll : '00'}
                  </div>
                </div>
              </div>
              
              {lastGameResult !== null && (
                <div className={`text-center p-4 rounded-lg mb-4 ${
                  lastGameResult 
                    ? 'bg-green-500 bg-opacity-30 border-2 border-green-400' 
                    : 'bg-red-500 bg-opacity-30 border-2 border-red-400'
                }`}>
                  <div className="text-2xl font-bold">
                    {lastGameResult ? '🎉 YOU WIN! 🎉' : '❌ YOU LOSE ❌'}
                  </div>
                </div>
              )}

              <div className="text-center text-gray-400">
                {wallet ? 'Ready to play!' : 'Connect Wallet First!'}
              </div>
            </div>

            {/* 投注控制 */}
            <div className="bg-black bg-opacity-60 rounded-lg p-6 border-2 border-yellow-400">
              <h3 className="text-xl font-bold mb-4 text-center text-yellow-400">PLACE YOUR BETS</h3>
              
              {/* 投注金额 */}
              <div className="mb-6">
                <label className="block text-sm font-semibold mb-2">WAGER (ETH)</label>
                <input
                  type="number"
                  step="0.0001"
                  min="0.0001"
                  value={wager}
                  onChange={(e) => setWager(e.target.value)}
                  className="w-full bg-gray-800 text-white p-3 rounded-lg border-2 border-gray-600 focus:border-yellow-400 focus:outline-none"
                  disabled={!wallet || isLoading}
                />
              </div>

              {/* 杠杆设置 */}
              <div className="mb-6">
                <div className="flex justify-between items-center mb-2">
                  <label className="text-sm font-semibold">LEVERAGE</label>
                  <span className="text-2xl font-bold text-yellow-400">{leverage}x</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="100"
                  value={leverage}
                  onChange={(e) => setLeverage(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-700 rounded-lg appearance-none cursor-pointer accent-yellow-400"
                  disabled={!wallet || isLoading}
                />
                <div className="flex justify-between text-xs text-gray-400 mt-1">
                  <span>1x</span>
                  <span>100x</span>
                </div>
                <div className="text-center mt-2 text-sm text-gray-300">
                  {leverage <= 10 ? 'Safe Bet' : leverage <= 50 ? 'Risky' : 'Extreme Risk'}: {winRate}% Chance to Win
                </div>
              </div>

              {/* 胜率和收益 */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <div className="bg-gray-800 p-4 rounded-lg text-center">
                  <div className="text-sm text-gray-400 mb-1">Win Chance</div>
                  <div className="text-2xl font-bold text-green-400">{winRate}%</div>
                </div>
                <div className="bg-gray-800 p-4 rounded-lg text-center">
                  <div className="text-sm text-gray-400 mb-1">Potential Payout</div>
                  <div className="text-2xl font-bold text-yellow-400">{potentialPayout.toFixed(4)} ETH</div>
                </div>
              </div>

              {/* 开始游戏按钮 */}
              <button
                onClick={handlePullLever}
                disabled={!wallet || isLoading || parseFloat(wager) <= 0}
                className="w-full bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 text-white font-bold py-4 px-6 rounded-lg text-xl transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isLoading ? '处理中...' : 'PULL LEVER'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
