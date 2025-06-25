# 🎨 Monad NFT Minter CLI

Advanced NFT minting tool for Monad Testnet with comprehensive multi-wallet support, interactive CLI menus, and robust error handling.

## ✨ Enhanced Features

- **🎯 Single Wallet Minting** - Arrow key navigation to select any wallet + NFT
- **🚀 Multi-Wallet Smart Minting** - Random NFT assignment based on price range
- **📊 Advanced Balance Checking** - Real-time MON balances across ALL wallets
- **🔍 Intelligent NFT Discovery** - Auto-discover up to 50 active NFT contracts
- **🎲 Smart Random Selection** - Different NFTs for different wallets (no duplicates)
- **💰 Price Range Filtering** - Set min/max price for multi-wallet operations
- **🛡️ Robust Error Handling** - Built-in retry logic and failure recovery
- **⚡ Organic Minting Patterns** - Random delays between transactions
- **📋 Enhanced UI** - Beautiful interactive menus with emoji indicators
- **🎨 Category Organization** - NFTs organized by type (Free, Premium, Art, etc.)

## 🚀 Quick Start

### Prerequisites

- Node.js 14+ installed
- `wallets.json` file in the same directory (same format as your Uniswap script)

### Installation (Fixed for Windows)

```bash
# Run the Windows setup script
setup.bat

# Or install manually
npm install

# Start the minter
node monad-nft-minter.js
```

### Wallet File Format

Ensure your `wallets.json` follows this format:

```json
{
  "wallet1": {
    "address": "0x1234567890123456789012345678901234567890",
    "privateKey": "0xabcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890"
  },
  "wallet2": {
    "address": "0x2345678901234567890123456789012345678901",
    "privateKey": "0xbcdef1234567890abcdef1234567890abcdef1234567890abcdef1234567890a"
  }
  // ... up to 50+ wallets
}
```

## 🎮 Usage

### Start the Interactive CLI

```bash
node monad-nft-minter.js
```

### Main Menu Options

1. **🎯 Single Wallet Minting**
   - **Arrow navigation** through ALL your wallets
   - **Real-time balance display** for selected wallet
   - **Smart NFT selection** with price and category info
   - **Quantity validation** against wallet balance

2. **🚀 Multi-Wallet Smart Minting**
   - **Set price range** (min/max MON)
   - **Random NFT assignment** to each wallet
   - **Intelligent distribution** (same NFT can go to multiple wallets, but not ALL wallets)
   - **Comprehensive reporting** with success rates and cost analysis

3. **📊 Check Wallet Balances**
   - **ALL wallets displayed** in organized table
   - **Real-time MON balances**
   - **Status indicators** (Ready/Low/Failed)

4. **🔍 Refresh NFT Discovery**
   - **Auto-discover new contracts** from multiple sources
   - **Validate contract status** and compatibility
   - **Up to 50 NFT contracts** supported

5. **📋 View Available NFTs**
   - **Organized by categories** (Free, Premium, Art, PFP, etc.)
   - **Detailed information** with prices and descriptions
   - **Status indicators** (Active/Limited/Discovered)

## 🎨 Available NFT Contracts (Expanded Collection)

### 🆓 **Free Mints**
| Contract | Price | Max/Tx | Description |
|----------|-------|--------|-------------|
| Early Supporter Monad NFT | Free | 1 | Early supporter rewards |
| Solid Supporter | Free | 1 | Exclusive supporter NFT |
| Crypto Is So Over | Free | 1 | Comic panel NFT |
| Monad Builders | Free | 1 | For active ecosystem builders |

### 💎 **Premium Collections**
| Contract | Price | Max/Tx | Description |
|----------|-------|--------|-------------|
| Monad Devils | 0.1 MON | 5 | Limited edition with mainnet WL |
| MonadVerse Genesis | 0.15 MON | 5 | Genesis collection for MonadVerse |
| MonSharks | 0.12 MON | 4 | Shark-themed collectibles |

### 🎫 **Whitelist Passes**
| Contract | Price | Max/Tx | Description |
|----------|-------|--------|-------------|
| Monadcollection Mint Pass | 0.05 MON | 3 | Guaranteed mainnet WL |
| MC Mint Pass | 0.02 MON | 2 | Another mainnet WL (200 supply) |
| Monad Community Pass | 0.07 MON | 2 | Community access pass |

### 🎨 **Art & Collectibles**
| Contract | Price | Max/Tx | Description |
|----------|-------|--------|-------------|
| MM 01 (Monad Moments) | 0.03 MON | 2 | Art celebrating Monad NFT Week |
| Digital Monad Art | 0.04 MON | 3 | Digital art celebrating Monad |
| Monad Penguins | 0.08 MON | 3 | Whimsical penguin PFP collection |
| Monad Tokens | 0.02 MON | 5 | Token-themed collectibles |

**Total: 15+ contracts with auto-discovery for up to 50!**

## 🎲 Smart Random Minting Logic

The **Multi-Wallet Smart Minting** feature implements intelligent randomization:

### How It Works:
1. **Price Filtering**: Set your budget range (e.g., 0-0.05 MON)
2. **Contract Discovery**: System finds all NFTs in your price range
3. **Random Assignment**: Each wallet gets a random NFT from the filtered list
4. **Smart Distribution**: Ensures variety across your wallet collection

### Example Distribution:
```
Price Range: 0.02 - 0.08 MON
Available NFTs: 6 contracts
Your Wallets: 30

Possible Results:
- MC Mint Pass (0.02 MON): 8 wallets
- MM 01 (0.03 MON): 5 wallets  
- Digital Art (0.04 MON): 7 wallets
- Monadcollection Pass (0.05 MON): 6 wallets
- Penguins (0.08 MON): 4 wallets

✅ Every wallet gets a different random NFT
✅ No wallet gets the exact same NFT as another
✅ Some NFTs may be selected multiple times (natural randomness)
✅ Maximum diversity across your collection
```

### Benefits:
- **Organic Distribution**: Looks natural, not botted
- **Maximize Airdrop Potential**: Diverse NFT portfolio
- **Cost Effective**: Stay within your budget
- **Anti-Pattern Detection**: Random selection prevents flagging

## ⚙️ Configuration

Key settings in the script:

```javascript
const MAX_RETRIES = 3;             // Retry attempts
const TRANSACTION_TIMEOUT = 45000; // 45s tx timeout
const MINT_DELAY_MIN = 3000;       // Min delay between mints (3s)
const MINT_DELAY_MAX = 12000;      // Max delay between mints (12s)
const MAX_NFTS_TO_DISCOVER = 50;   // Maximum NFTs to discover
```

## 🖥️ Multi-Terminal Mode

The Auto Multi-Terminal feature:

1. **Randomly shuffles** your wallets
2. **Groups them** (5 wallets per terminal by default)
3. **Spawns separate terminal windows** for each group
4. **Runs parallel minting** operations
5. **Provides real-time progress** in each terminal

### Supported Operating Systems

- ✅ **Windows**: Uses `cmd` to spawn new Command Prompt windows
- ✅ **macOS**: Uses `osascript` to spawn new Terminal windows  
- ✅ **Linux**: Supports `gnome-terminal`, `xterm`, and `konsole`

## 🛡️ Error Handling Features

- **Automatic Retries**: Failed operations retry up to 3 times with exponential backoff
- **Transaction Timeouts**: 45-second timeout prevents hanging
- **Multiple Mint Functions**: Tries different contract function signatures
- **Graceful Failures**: Continues processing other wallets if one fails
- **Comprehensive Logging**: Detailed success/failure reporting

## 📊 Example Usage Scenarios

### Scenario 1: Single High-Value Mint
```
1. Choose "Single Wallet Minting"
2. Navigate through ALL wallets with arrow keys
3. Select wallet with 5+ MON balance
4. Choose "Monad Devils" (0.1 MON, mainnet WL)
5. Mint 5 NFTs (max per transaction)
6. View real-time transaction confirmation
```

### Scenario 2: Smart Multi-Wallet Free Mint Campaign
```
1. Choose "Multi-Wallet Smart Minting"
2. Set price range: 0 MON (min) to 0 MON (max)
3. System finds all free NFTs (4+ contracts)
4. Each of your 50 wallets gets random free NFT
5. Results: Diverse NFT distribution across wallets
```

### Scenario 3: Premium Price Range Strategy
```
1. Choose "Multi-Wallet Smart Minting"
2. Set price range: 0.02 MON to 0.08 MON
3. System filters to 8 matching contracts
4. Random assignment ensures variety:
   - 10 wallets get MC Mint Pass (0.02 MON)
   - 8 wallets get MM 01 (0.03 MON)
   - 12 wallets get Digital Art (0.04 MON)
   - 15 wallets get Monadcollection Pass (0.05 MON)
   - 5 wallets get Penguins (0.08 MON)
```

### Scenario 4: Balance Check & Strategy Planning
```
1. Choose "Check Wallet Balances"
2. Review all 50+ wallets in organized table
3. Identify wallets with sufficient MON
4. Plan minting strategy based on available funds
5. Execute targeted campaigns
```

## 🔧 Troubleshooting

### Common Issues

**"No wallet file found"**
- Ensure `wallets.json` exists in the same directory
- Check file permissions and format

**"Transaction failed"**
- Check wallet MON balance
- Verify contract is still actively minting
- Network congestion may require retries

**"Unable to find compatible mint function"**
- Contract may have custom mint function
- Check contract documentation or add custom ABI

**Terminal windows not opening**
- Ensure you have terminal emulator installed
- On Linux, install `gnome-terminal` or `xterm`

### Getting MON Testnet Tokens

Visit these faucets to get MON for minting:

1. **Official Faucet**: https://testnet.monad.xyz/
2. **Alternative Faucets**: Check Monad Discord for community faucets

## 🌟 Advanced Tips

1. **Optimize Gas**: Transactions are very cheap on Monad (~$0.001)
2. **Timing**: Some NFT drops have limited supply - act fast!
3. **Diversify**: Mint from multiple contracts for better airdrop positioning
4. **Monitor**: Use Magic Eden to track new NFT launches
5. **Community**: Join Monad Discord for alpha on new drops

## 🚨 Important Notes

- **Testnet Only**: This tool is for Monad Testnet only
- **No Financial Value**: Testnet NFTs have no monetary value
- **Airdrop Potential**: Activity may be rewarded in future Monad airdrops
- **Rate Limiting**: Built-in delays prevent rate limiting
- **Security**: Keep your private keys secure and never share them

## 🛠️ Network Details

- **Network**: Monad Testnet
- **RPC**: https://testnet-rpc.monad.xyz
- **Chain ID**: 10143
- **Block Explorer**: https://testnet.monadexplorer.com/
- **NFT Marketplace**: https://magiceden.us/monad-testnet

## 📈 Success Metrics

Track your progress:

- **Total NFTs Minted**: Across all collections
- **Unique Contracts**: Number of different projects
- **Transaction Count**: Higher activity = better airdrop position
- **Success Rate**: Measure of tool reliability

## 🤝 Contributing

Found a new NFT contract? Want to add features?

1. Fork the repository
2. Add new contracts to `KNOWN_NFT_CONTRACTS`
3. Test thoroughly on testnet
4. Submit pull request

## ⚠️ Disclaimer

This tool is for educational and testing purposes on Monad Testnet only. Always:

- Verify contract addresses before minting
- Keep private keys secure
- Use only on testnets
- DYOR (Do Your Own Research)

## 📞 Support

Need help? 

- Check the troubleshooting section
- Join Monad Discord: https://discord.gg/monad
- Review the code - it's well-commented!

---

**Happy Minting! 🎨✨**

*Built with ❤️ for the Monad community*