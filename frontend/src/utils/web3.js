import { ethers } from 'ethers';
import { CONTRACT_ADDRESS, NETWORK_CONFIG, SEPOLIA_CHAIN_ID } from '../config';
import MintLeverageABI from '../abis/MintLeverage.json';

/**
 * 检查是否安装了 MetaMask
 */
export const checkMetaMask = () => {
  if (typeof window.ethereum !== 'undefined') {
    return true;
  }
  alert('请先安装 MetaMask 钱包扩展！');
  return false;
};

/**
 * 连接到 MetaMask 钱包
 */
export const connectWallet = async () => {
  if (!checkMetaMask()) {
    return null;
  }

  try {
    console.log('开始连接钱包...');
    
    // 请求账户访问（添加超时）
    const accountsPromise = window.ethereum.request({
      method: 'eth_requestAccounts',
    });
    
    const timeoutPromise = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('连接超时：请检查 MetaMask 是否已解锁，并在弹窗中确认连接')), 30000);
    });
    
    const accounts = await Promise.race([accountsPromise, timeoutPromise]);
    
    if (!accounts || accounts.length === 0) {
      throw new Error('未获取到账户，请确保 MetaMask 已解锁');
    }

    console.log('账户已连接，检查网络...');
    
    // 检查网络（添加超时）
    const chainIdPromise = window.ethereum.request({ method: 'eth_chainId' });
    const chainIdTimeout = new Promise((_, reject) => {
      setTimeout(() => reject(new Error('获取网络信息超时')), 10000);
    });
    
    const chainId = await Promise.race([chainIdPromise, chainIdTimeout]);
    
    console.log('当前网络 Chain ID:', chainId);
    
    if (chainId !== SEPOLIA_CHAIN_ID) {
      console.log('需要切换到 Sepolia 网络...');
      // 尝试切换到 Sepolia 网络
      try {
        const switchPromise = window.ethereum.request({
          method: 'wallet_switchEthereumChain',
          params: [{ chainId: SEPOLIA_CHAIN_ID }],
        });
        
        const switchTimeout = new Promise((_, reject) => {
          setTimeout(() => reject(new Error('网络切换超时：请在 MetaMask 中手动切换到 Sepolia 网络')), 30000);
        });
        
        await Promise.race([switchPromise, switchTimeout]);
        console.log('已切换到 Sepolia 网络');
      } catch (switchError) {
        // 如果网络不存在，添加网络
        if (switchError.code === 4902) {
          console.log('Sepolia 网络不存在，正在添加...');
          const addPromise = window.ethereum.request({
            method: 'wallet_addEthereumChain',
            params: [NETWORK_CONFIG],
          });
          
          const addTimeout = new Promise((_, reject) => {
            setTimeout(() => reject(new Error('添加网络超时：请在 MetaMask 中手动添加 Sepolia 网络')), 30000);
          });
          
          await Promise.race([addPromise, addTimeout]);
          console.log('已添加 Sepolia 网络');
        } else if (switchError.code === 4001) {
          throw new Error('用户拒绝了网络切换，请在 MetaMask 中手动切换到 Sepolia 网络');
        } else {
          throw switchError;
        }
      }
    }

    console.log('创建 provider 和 signer...');
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    const address = await signer.getAddress();
    
    console.log('获取账户余额...');
    const balance = await provider.getBalance(address);

    console.log('钱包连接成功！');
    return {
      address,
      balance: ethers.formatEther(balance),
      provider,
      signer,
    };
  } catch (error) {
    console.error('连接钱包失败:', error);
    
    // 提供更友好的错误信息
    let errorMessage = error.message || '连接钱包失败';
    
    if (error.code === 4001) {
      errorMessage = '用户拒绝了连接请求';
    } else if (error.message.includes('超时')) {
      errorMessage = error.message;
    } else if (error.message.includes('MetaMask')) {
      errorMessage = '请确保 MetaMask 已安装并解锁';
    }
    
    throw new Error(errorMessage);
  }
};

/**
 * 获取合约实例
 */
export const getContract = (signer) => {
  if (!CONTRACT_ADDRESS) {
    throw new Error('合约地址未配置！请先部署合约并更新 config.js');
  }
  return new ethers.Contract(CONTRACT_ADDRESS, MintLeverageABI, signer);
};

/**
 * 获取合约实例（只读）
 */
export const getContractReadOnly = (provider) => {
  if (!CONTRACT_ADDRESS) {
    throw new Error('合约地址未配置！请先部署合约并更新 config.js');
  }
  return new ethers.Contract(CONTRACT_ADDRESS, MintLeverageABI, provider);
};

/**
 * 监听账户变化
 */
export const onAccountsChanged = (callback) => {
  if (window.ethereum) {
    window.ethereum.on('accountsChanged', callback);
  }
};

/**
 * 监听网络变化
 */
export const onChainChanged = (callback) => {
  if (window.ethereum) {
    window.ethereum.on('chainChanged', callback);
  }
};
