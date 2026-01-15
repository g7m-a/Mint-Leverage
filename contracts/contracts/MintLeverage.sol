// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/**
 * @title MintLeverage
 * @dev 区块链杠杆游戏合约
 * 玩家设置杠杆（1x-100x），投注ETH，系统生成随机数判断胜负
 */
contract MintLeverage {
    // 游戏状态
    struct Game {
        address player;
        uint256 wager;
        uint256 leverage;
        uint256 targetNumber;
        uint256 dealerRoll;
        bool isFinished;
        bool isWon;
        uint256 timestamp;
    }

    // 游戏记录
    mapping(uint256 => Game) public games;
    uint256 public gameCounter;
    
    // 累计奖池
    uint256 public jackpot;
    
    // 事件
    event GameStarted(
        uint256 indexed gameId,
        address indexed player,
        uint256 wager,
        uint256 leverage,
        uint256 targetNumber
    );
    
    event GameFinished(
        uint256 indexed gameId,
        address indexed player,
        bool isWon,
        uint256 dealerRoll,
        uint256 payout
    );
    
    event JackpotUpdated(uint256 newJackpot);

    /**
     * @dev 开始游戏
     * @param leverage 杠杆倍数 (1-100)
     */
    function pullLever(uint256 leverage) external payable {
        require(msg.value > 0, "Wager must be greater than 0");
        require(leverage >= 1 && leverage <= 100, "Leverage must be between 1x and 100x");
        
        // 计算目标数字和胜率
        // 胜率 = 100 / leverage，目标数字 = 胜率（向下取整）
        uint256 winRate = 100 / leverage;
        uint256 targetNumber = winRate;
        
        // 生成随机数（1-100）
        uint256 dealerRoll = generateRandomNumber();
        
        // 计算潜在收益
        uint256 potentialPayout = msg.value * leverage;
        
        // 检查合约余额是否足够支付
        require(address(this).balance >= potentialPayout, "Insufficient contract balance");
        
        // 创建游戏记录
        gameCounter++;
        games[gameCounter] = Game({
            player: msg.sender,
            wager: msg.value,
            leverage: leverage,
            targetNumber: targetNumber,
            dealerRoll: dealerRoll,
            isFinished: true,
            isWon: dealerRoll <= targetNumber,
            timestamp: block.timestamp
        });
        
        // 判断胜负并处理支付
        if (dealerRoll <= targetNumber) {
            // 玩家获胜
            uint256 payout = potentialPayout;
            jackpot = jackpot > payout ? jackpot - payout : 0;
            
            (bool success, ) = payable(msg.sender).call{value: payout}("");
            require(success, "Payment failed");
            
            emit GameFinished(gameCounter, msg.sender, true, dealerRoll, payout);
        } else {
            // 玩家失败，投注进入奖池
            jackpot += msg.value;
            emit GameFinished(gameCounter, msg.sender, false, dealerRoll, 0);
        }
        
        emit GameStarted(gameCounter, msg.sender, msg.value, leverage, targetNumber);
        emit JackpotUpdated(jackpot);
    }
    
    /**
     * @dev 生成1-100的随机数
     * 使用区块信息生成伪随机数（适合测试环境）
     */
    function generateRandomNumber() private view returns (uint256) {
        uint256 random = uint256(
            keccak256(
                abi.encodePacked(
                    block.timestamp,
                    block.prevrandao,
                    msg.sender,
                    gameCounter
                )
            )
        );
        return (random % 100) + 1; // 返回 1-100
    }
    
    /**
     * @dev 获取当前奖池
     */
    function getJackpot() external view returns (uint256) {
        return jackpot;
    }
    
    /**
     * @dev 获取游戏信息
     */
    function getGame(uint256 gameId) external view returns (Game memory) {
        return games[gameId];
    }
    
    /**
     * @dev 接收ETH（用于充值奖池）
     */
    receive() external payable {
        jackpot += msg.value;
        emit JackpotUpdated(jackpot);
    }
    
}
