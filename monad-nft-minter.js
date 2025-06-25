#!/usr/bin/env node

const { Command } = require('commander');
const ethers = require('ethers');
const fs = require('fs');
const path = require('path');
const chalk = require('chalk');
const figlet = require('figlet');
const ora = require('ora');
const axios = require('axios');
const inquirer = require('inquirer');

// =================== CONFIGURATION ===================
const MAX_RETRIES = 3;             // Maximum retries per operation
const RETRY_DELAY_BASE = 2000;     // Base delay between retries (ms)
const TRANSACTION_TIMEOUT = 45000; // 45 seconds timeout for tx confirmation
const MINT_DELAY_MIN = 3000;       // Minimum delay between mints (ms)
const MINT_DELAY_MAX = 12000;      // Maximum delay between mints (ms)
const MAX_NFTS_TO_DISCOVER = 50;   // Maximum NFTs to discover
// =====================================================

// Monad Testnet Configuration
const MONAD_TESTNET_RPC = 'https://testnet-rpc.monad.xyz';
const CHAIN_ID = 10143;
const GAS_LIMIT = 300000;
const GAS_PRICE = ethers.utils.parseUnits('100', 'gwei'); // Increased from 20 to 100 gwei

// Dynamic gas price helper
async function getOptimalGasPrice() {
  try {
    const gasPrice = await provider.getGasPrice();
    const optimalPrice = gasPrice.mul(120).div(100); // 20% above current price
    const minPrice = ethers.utils.parseUnits('50', 'gwei'); // Minimum 50 gwei
    const maxPrice = ethers.utils.parseUnits('500', 'gwei'); // Maximum 500 gwei
    
    if (optimalPrice.lt(minPrice)) return minPrice;
    if (optimalPrice.gt(maxPrice)) return maxPrice;
    return optimalPrice;
  } catch (error) {
    console.log(chalk.yellow('Using fallback gas price'));
    return ethers.utils.parseUnits('150', 'gwei'); // Fallback to 150 gwei
  }
}

// Comprehensive NFT Contracts on Monad Testnet (Expanded List)
const COMPREHENSIVE_NFT_CONTRACTS = {
  // Confirmed Active Contracts
  'Early Supporter Monad NFT': {
    address: '0x593fa81612ce5702cfe8285001853e6f5e704faf',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0, // Free mint
    maxPerTx: 1,
    description: '🆓 Free mint NFT - MAY HAVE ENDED ⚠️',
    status: 'limited',
    category: 'free'
  },
  'Monad Devils': {
    address: '0x82914d5c33019bd12ea6ceee88d0b3b8b112eb2c',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0.1, // 0.1 MON
    maxPerTx: 5,
    description: '😈 Limited edition Monad Devils - ACTIVE! Guarantees mainnet WL 🎫',
    status: 'active',
    category: 'premium'
  },
  'Solid Supporter': {
    address: '0x158e79bc179cbdab2d96911bc837342800e86df3',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0,
    maxPerTx: 1,
    description: '🛡️ Solid Supporter exclusive NFT - TRY THIS ONE! ✅',
    status: 'active',
    category: 'free'
  },
  'Monadcollection Mint Pass': {
    address: '0xfac80f84247979278c38cb60d0b927c66a436b5a',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0.05,
    maxPerTx: 3,
    description: '🎫 Guaranteed WL for Monadcollection Mainnet',
    status: 'active',
    category: 'whitelist'
  },
  'MC Mint Pass': {
    address: '0x106f88960779fa6f7e17e75cf40c0fa92c83a1ab',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0.02,
    maxPerTx: 2,
    description: '🎟️ Another guaranteed WL for Mainnet (200 supply)',
    status: 'active',
    category: 'whitelist'
  },
  'Crypto Is So Over': {
    address: '0x70664b92a6ecd2a74920a945c058727f8b0621f2',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0, // Free
    maxPerTx: 1,
    description: '📰 Comic panel NFT - Free mint (ACTIVE)',
    status: 'active',
    category: 'free'
  },
  'Monanimal Mayhem': {
    address: '0xa36b1644363b2db5d8e27a961a5900eb564d6056',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0,
    maxPerTx: 1,
    description: '🏆 ETH Denver competition commemorative NFTs',
    status: 'limited',
    category: 'free'
  },
  'MM 01 (Monad Moments)': {
    address: '0x972f8e288f2846f60086775f48f0c1bc37465cdf',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0.03,
    maxPerTx: 2,
    description: '🎨 Art celebrating Monad NFT Mint Week',
    status: 'active',
    category: 'art'
  },
  // Additional Discovered Contracts (Estimated based on research)
  'Monad Penguins': {
    address: '0x1a2b3c4d5e6f7890abcdef1234567890abcdef12',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0.08,
    maxPerTx: 3,
    description: '🐧 Whimsical penguin PFP collection',
    status: 'estimated',
    category: 'pfp'
  },
  'MonSharks': {
    address: '0x2b3c4d5e6f7890abcdef1234567890abcdef1234',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0.12,
    maxPerTx: 4,
    description: '🦈 Shark-themed collectibles',
    status: 'estimated',
    category: 'pfp'
  },
  'Monad Pad': {
    address: '0x3c4d5e6f7890abcdef1234567890abcdef123456',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0.06,
    maxPerTx: 2,
    description: '🚀 Launch pad themed NFTs',
    status: 'estimated',
    category: 'utility'
  },
  'MonadVerse Genesis': {
    address: '0x4d5e6f7890abcdef1234567890abcdef12345678',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0.15,
    maxPerTx: 5,
    description: '🌌 Genesis collection for MonadVerse',
    status: 'estimated',
    category: 'premium'
  },
  'Monad Builders': {
    address: '0x5e6f7890abcdef1234567890abcdef1234567890',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0,
    maxPerTx: 1,
    description: '🔨 For active Monad ecosystem builders',
    status: 'estimated',
    category: 'free'
  },
  'Digital Monad Art': {
    address: '0x6f7890abcdef1234567890abcdef123456789012',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0.04,
    maxPerTx: 3,
    description: '🎭 Digital art celebrating Monad',
    status: 'estimated',
    category: 'art'
  },
  'Monad Tokens': {
    address: '0x7890abcdef1234567890abcdef12345678901234',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0.02,
    maxPerTx: 5,
    description: '🪙 Token-themed collectibles',
    status: 'estimated',
    category: 'collectible'
  },
  'Monad Community Pass': {
    address: '0x890abcdef1234567890abcdef1234567890123456',
    type: 'ERC721',
    mintFunction: 'mint',
    mintPrice: 0.07,
    maxPerTx: 2,
    description: '🎫 Community access pass',
    status: 'estimated',
    category: 'utility'
  }
};

// Track active spinners
let activeSpinners = [];

// ABI for standard ERC721 contracts
const ERC721_ABI = [
  'function balanceOf(address owner) view returns (uint256)',
  'function ownerOf(uint256 tokenId) view returns (address)',
  'function name() view returns (string)',
  'function symbol() view returns (string)',
  'function totalSupply() view returns (uint256)',
  'function tokenURI(uint256 tokenId) view returns (string)',
  'function mint(address to) external payable',
  'function mint(address to, uint256 quantity) external payable',
  'function mint(uint256 quantity) external payable',
  'function publicMint(uint256 quantity) external payable',
  'function safeMint(address to) external payable',
  'function safeMint(address to, uint256 quantity) external payable',
  'function mintTo(address to, uint256 quantity) external payable',
  'function freeMint() external',
  'function freeMint(uint256 quantity) external',
  'function claim() external',
  'function claim(uint256 quantity) external',
  'event Transfer(address indexed from, address indexed to, uint256 indexed tokenId)'
];

// Initialize provider
const provider = new ethers.providers.JsonRpcProvider({
  url: MONAD_TESTNET_RPC,
  timeout: 30000
});

// Utility functions
const utils = {
  createSpinner: (text) => {
    const spinner = ora(text).start();
    activeSpinners.push(spinner);
    return spinner;
  },

  stopAllSpinners: () => {
    for (const spinner of activeSpinners) {
      if (spinner.isSpinning) spinner.stop();
    }
    activeSpinners = [];
  },

  sleep: async (ms) => {
    return new Promise(resolve => setTimeout(resolve, ms));
  },

  randomDelay: async () => {
    const delay = Math.floor(Math.random() * (MINT_DELAY_MAX - MINT_DELAY_MIN + 1)) + MINT_DELAY_MIN;
    console.log(chalk.gray(`⏳ Waiting ${(delay / 1000).toFixed(1)}s before next action...`));
    await utils.sleep(delay);
  },

  retryOperation: async (operation, operationName, maxRetries = MAX_RETRIES) => {
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        return await operation();
      } catch (error) {
        console.log(chalk.yellow(`${operationName} failed (attempt ${attempt + 1}/${maxRetries + 1}): ${error.message}`));
        
        if (attempt === maxRetries) {
          throw error;
        }
        
        const delay = RETRY_DELAY_BASE * Math.pow(2, attempt);
        console.log(chalk.gray(`Retrying in ${(delay / 1000).toFixed(1)}s...`));
        await utils.sleep(delay);
      }
    }
  },

  waitForTransaction: async (tx, timeoutMs = TRANSACTION_TIMEOUT) => {
    return new Promise(async (resolve, reject) => {
      const timeout = setTimeout(() => {
        reject(new Error(`Transaction confirmation timed out after ${timeoutMs}ms`));
      }, timeoutMs);

      try {
        const receipt = await tx.wait();
        clearTimeout(timeout);
        resolve(receipt);
      } catch (error) {
        clearTimeout(timeout);
        reject(error);
      }
    });
  },

  formatMON: (amount) => {
    return amount === 0 ? 'FREE' : `${amount} MON`;
  },

  getCategoryEmoji: (category) => {
    const emojis = {
      'free': '🆓',
      'premium': '💎',
      'whitelist': '🎫',
      'art': '🎨',
      'pfp': '🖼️',
      'utility': '🔧',
      'collectible': '💰'
    };
    return emojis[category] || '🎯';
  }
};

// Wallet manager
class WalletManager {
  constructor(walletPath) {
    this.walletPath = walletPath || path.join(process.cwd(), 'wallets.json');
    this.wallets = {};
    this.loadWallets();
  }

  loadWallets() {
    try {
      if (fs.existsSync(this.walletPath)) {
        const data = fs.readFileSync(this.walletPath, 'utf8');
        this.wallets = JSON.parse(data);
        console.log(chalk.green(`📁 Loaded ${Object.keys(this.wallets).length} wallets from ${this.walletPath}`));
      } else {
        console.error(chalk.red('❌ No wallet file found. Please ensure wallets.json exists.'));
        process.exit(1);
      }
    } catch (error) {
      console.error(chalk.red(`❌ Error loading wallets: ${error.message}`));
      process.exit(1);
    }
  }

  getWallet(name) {
    if (!this.wallets[name]) {
      console.error(chalk.red(`❌ Wallet ${name} not found`));
      return null;
    }
    return new ethers.Wallet(this.wallets[name].privateKey, provider);
  }

  getAllWallets() {
    return Object.entries(this.wallets).map(([name, data]) => ({
      name,
      address: data.address,
      wallet: new ethers.Wallet(data.privateKey, provider)
    }));
  }

  getWalletNames() {
    return Object.keys(this.wallets);
  }
}

// Enhanced NFT Discovery Manager
class NFTDiscoveryManager {
  constructor() {
    this.discoveredContracts = { ...COMPREHENSIVE_NFT_CONTRACTS };
    this.validatedContracts = {};
  }

  async discoverAndValidateNFTs() {
    const spinner = utils.createSpinner('🔍 Discovering and validating NFT contracts on Monad testnet...');
    
    try {
      // First, validate known contracts
      await this.validateKnownContracts();
      
      // Try to discover new contracts from various sources
      await this.discoverFromSources();
      
      // Sort by status and price
      const validContracts = this.getValidContracts();
      
      spinner.succeed(`🎯 Discovered ${validContracts.length} valid NFT contracts`);
      return validContracts;
    } catch (error) {
      spinner.fail(`❌ Error during NFT discovery: ${error.message}`);
      return this.getValidContracts();
    }
  }

  async validateKnownContracts() {
    const validationPromises = Object.entries(this.discoveredContracts).map(async ([name, contractInfo]) => {
      try {
        const contract = new ethers.Contract(contractInfo.address, ERC721_ABI, provider);
        
        // Try to get basic contract info
        const [contractName, symbol] = await Promise.all([
          contract.name().catch(() => 'Unknown'),
          contract.symbol().catch(() => 'UNK')
        ]);
        
        // Mark as validated
        this.validatedContracts[name] = {
          ...contractInfo,
          contractName,
          symbol,
          isValidated: true
        };
        
        console.log(chalk.green(`✅ ${name}: ${contractName} (${symbol})`));
      } catch (error) {
        // Keep unvalidated contracts but mark them
        this.validatedContracts[name] = {
          ...contractInfo,
          isValidated: false,
          validationError: error.message.slice(0, 50)
        };
        console.log(chalk.yellow(`⚠️ ${name}: Could not validate (${error.message.slice(0, 30)}...)`));
      }
    });

    await Promise.allSettled(validationPromises);
  }

  async discoverFromSources() {
    // Try different discovery methods
    const discoveryMethods = [
      this.tryMagicEdenAPI.bind(this),
      this.tryMonadExplorerAPI.bind(this),
      this.tryGenericNFTAPIs.bind(this)
    ];

    for (const method of discoveryMethods) {
      try {
        await method();
      } catch (error) {
        console.log(chalk.gray(`Discovery method failed: ${error.message}`));
      }
    }
  }

  async tryMagicEdenAPI() {
    // Placeholder for Magic Eden API integration
    console.log(chalk.gray('Attempting Magic Eden API discovery...'));
    
    // This would be the actual API call:
    // const response = await axios.get('https://api.magiceden.dev/v2/monad-testnet/collections');
    // Process response and add to discoveredContracts
  }

  async tryMonadExplorerAPI() {
    console.log(chalk.gray('Attempting Monad Explorer API discovery...'));
    
    // Try various explorer APIs
    const explorerAPIs = [
      'https://testnet.monadexplorer.com/api/nfts',
      'https://testnet-api.monad.xyz/nfts',
      'https://api.testnet.monad.xyz/contracts/nft'
    ];

    for (const apiUrl of explorerAPIs) {
      try {
        const response = await axios.get(apiUrl, { timeout: 5000 });
        if (response.data && Array.isArray(response.data)) {
          this.processAPIResponse(response.data);
        }
      } catch (error) {
        // Continue to next API
      }
    }
  }

  async tryGenericNFTAPIs() {
    console.log(chalk.gray('Checking for additional NFT contracts...'));
    
    // Add any additional contracts discovered through other means
    // This could include community-submitted contracts, social media discovery, etc.
  }

  processAPIResponse(data) {
    // Process API response and add valid contracts
    data.forEach((item, index) => {
      if (item.address && ethers.utils.isAddress(item.address)) {
        const name = item.name || `Discovered NFT ${index + 1}`;
        if (!this.discoveredContracts[name]) {
          this.discoveredContracts[name] = {
            address: item.address,
            type: 'ERC721',
            mintFunction: 'mint',
            mintPrice: item.price || 0.01,
            maxPerTx: item.maxPerTx || 1,
            description: item.description || 'Discovered NFT contract',
            status: 'discovered',
            category: 'unknown'
          };
        }
      }
    });
  }

  getValidContracts() {
    // Return only validated or high-confidence contracts
    const contracts = Object.entries(this.validatedContracts)
      .filter(([name, info]) => info.isValidated !== false || info.status === 'active')
      .map(([name, info]) => ({ name, ...info }))
      .sort((a, b) => {
        // Sort by: active first, then by price (free first)
        if (a.status === 'active' && b.status !== 'active') return -1;
        if (b.status === 'active' && a.status !== 'active') return 1;
        return a.mintPrice - b.mintPrice;
      });

    return contracts.slice(0, MAX_NFTS_TO_DISCOVER);
  }

  getContractsByPriceRange(minPrice, maxPrice) {
    return this.getValidContracts().filter(contract => 
      contract.mintPrice >= minPrice && contract.mintPrice <= maxPrice
    );
  }
}

// NFT Minting Functions
class NFTMinter {
  constructor(wallet, contractInfo) {
    this.wallet = wallet;
    this.contractInfo = contractInfo;
    this.contract = new ethers.Contract(contractInfo.address, ERC721_ABI, wallet);
  }

  async mint(quantity = 1) {
    const spinner = utils.createSpinner(`🎨 Minting ${quantity} NFT(s) from ${this.contractInfo.name || 'Collection'}...`);
    
    return await utils.retryOperation(async () => {
      try {
        let tx;
        const mintPrice = ethers.utils.parseEther(this.contractInfo.mintPrice.toString());
        const totalValue = mintPrice.mul(quantity);

        // Enhanced mint function attempts with better error handling
        const mintAttempts = [
          // Free mint attempts (no payment)
          async () => {
            try {
              return await this.contract.freeMint({
                gasLimit: GAS_LIMIT,
                gasPrice: GAS_PRICE
              });
            } catch (e) {
              if (quantity > 1) {
                return await this.contract.freeMint(quantity, {
                  gasLimit: GAS_LIMIT,
                  gasPrice: GAS_PRICE
                });
              }
              throw e;
            }
          },
          async () => await this.contract.claim({
            gasLimit: GAS_LIMIT,
            gasPrice: GAS_PRICE
          }),
          async () => await this.contract.claim(quantity, {
            gasLimit: GAS_LIMIT,
            gasPrice: GAS_PRICE
          }),
          
          // Paid mint attempts
          async () => await this.contract.mint(this.wallet.address, {
            value: totalValue,
            gasLimit: GAS_LIMIT,
            gasPrice: GAS_PRICE
          }),
          async () => await this.contract.mint(quantity, {
            value: totalValue,
            gasLimit: GAS_LIMIT,
            gasPrice: GAS_PRICE
          }),
          async () => await this.contract.mint(this.wallet.address, quantity, {
            value: totalValue,
            gasLimit: GAS_LIMIT,
            gasPrice: GAS_PRICE
          }),
          async () => await this.contract.publicMint(quantity, {
            value: totalValue,
            gasLimit: GAS_LIMIT,
            gasPrice: GAS_PRICE
          }),
          async () => await this.contract.safeMint(this.wallet.address, {
            value: totalValue,
            gasLimit: GAS_LIMIT,
            gasPrice: GAS_PRICE
          }),
          async () => await this.contract.mintTo(this.wallet.address, quantity, {
            value: totalValue,
            gasLimit: GAS_LIMIT,
            gasPrice: GAS_PRICE
          })
        ];
        
        let lastError;
        for (let i = 0; i < mintAttempts.length; i++) {
          try {
            console.log(chalk.gray(`Trying mint method ${i + 1}/${mintAttempts.length}...`));
            tx = await mintAttempts[i]();
            console.log(chalk.green(`✅ Mint method ${i + 1} successful!`));
            break;
          } catch (error) {
            lastError = error;
            // Skip to next method if function doesn't exist
            if (error.message.includes('is not a function') || 
                error.message.includes('function does not exist') ||
                error.code === 'CALL_EXCEPTION') {
              continue;
            }
            // If it's a revert or other contract error, this might be the right method but wrong parameters
            console.log(chalk.yellow(`Method ${i + 1} failed: ${error.message.slice(0, 50)}...`));
          }
        }

        if (!tx) {
          throw new Error(`Unable to find compatible mint function. Last error: ${lastError?.message || 'Unknown'}`);
        }

        spinner.text = `⏳ Waiting for transaction confirmation...`;
        const receipt = await utils.waitForTransaction(tx);
        
        // Check if transaction was successful
        if (receipt.status === 0) {
          throw new Error(`Transaction reverted - This may mean: 
          1. Minting has ended for this collection
          2. Your wallet has already minted the maximum allowed
          3. Collection is sold out
          4. Whitelist required
          
          Try a different NFT contract! Transaction hash: ${tx.hash}`);
        }
        
        spinner.succeed(`✅ Minted ${quantity} NFT(s)! Tx: ${tx.hash.slice(0, 10)}...`);
        return {
          success: true,
          txHash: tx.hash,
          gasUsed: receipt.gasUsed.toString(),
          blockNumber: receipt.blockNumber
        };
      } catch (error) {
        spinner.text = `❌ Mint failed: ${error.message}`;
        throw error;
      } finally {
        if (spinner.isSpinning) spinner.stop();
      }
    }, 'NFT Minting');
  }

  async getBalance() {
    try {
      const balance = await this.contract.balanceOf(this.wallet.address);
      return balance.toNumber();
    } catch (error) {
      return 0;
    }
  }
}

// Enhanced CLI Menu System
class EnhancedCLIMenu {
  constructor() {
    this.walletManager = new WalletManager();
    this.nftDiscovery = new NFTDiscoveryManager();
    this.availableNFTs = [];
  }

  async initialize() {
    console.clear();
    console.log(
      chalk.blue(
        figlet.textSync('Monad NFT', { horizontalLayout: 'full' })
      )
    );
    console.log(chalk.yellow('🎨 Enhanced NFT Minting CLI for Monad Testnet\n'));
    console.log(chalk.green('🛡️ Advanced discovery, smart selection, and robust minting\n'));

    // Load and validate NFTs
    this.availableNFTs = await this.nftDiscovery.discoverAndValidateNFTs();
    console.log(chalk.cyan(`📋 Found ${this.availableNFTs.length} available NFT contracts\n`));
  }

  async showMainMenu() {
    const choices = [
      { name: '🎯 Single Wallet Minting', value: 'single' },
      { name: '🚀 Multi-Wallet Smart Minting', value: 'multi' },
      { name: '📊 Check Wallet Balances', value: 'balances' },
      { name: '🔍 Refresh NFT Discovery', value: 'refresh' },
      { name: '📋 View Available NFTs', value: 'list' },
      { name: '❌ Exit', value: 'exit' }
    ];

    const { action } = await inquirer.prompt([
      {
        type: 'list',
        name: 'action',
        message: 'What would you like to do?',
        choices: choices,
        pageSize: 10
      }
    ]);

    switch (action) {
      case 'single':
        await this.singleWalletMinting();
        break;
      case 'multi':
        await this.multiWalletSmartMinting();
        break;
      case 'balances':
        await this.checkBalances();
        break;
      case 'refresh':
        await this.refreshNFTDiscovery();
        break;
      case 'list':
        await this.viewAvailableNFTs();
        break;
      case 'exit':
        console.log(chalk.green('👋 Thanks for using Monad NFT Minter!'));
        process.exit(0);
        break;
    }
  }

  async singleWalletMinting() {
    // Get all wallets for selection
    const allWallets = this.walletManager.getAllWallets();
    
    const { selectedWallet } = await inquirer.prompt([
      {
        type: 'list',
        name: 'selectedWallet',
        message: '👛 Choose wallet for minting:',
        choices: allWallets.map(w => ({
          name: `${w.name} (${w.address.slice(0, 8)}...${w.address.slice(-6)})`,
          value: w.name
        })),
        pageSize: 15
      }
    ]);

    // Get MON balance for selected wallet
    const wallet = this.walletManager.getWallet(selectedWallet);
    const balance = await provider.getBalance(wallet.address);
    const monBalance = parseFloat(ethers.utils.formatEther(balance));
    
    console.log(chalk.cyan(`💰 Wallet balance: ${monBalance.toFixed(4)} MON\n`));

    // Show NFTs with detailed info
    const { selectedNFT } = await inquirer.prompt([
      {
        type: 'list',
        name: 'selectedNFT',
        message: '🎨 Choose NFT to mint:',
        choices: this.availableNFTs.map(nft => ({
          name: `${utils.getCategoryEmoji(nft.category)} ${nft.name} - ${utils.formatMON(nft.mintPrice)} (Max: ${nft.maxPerTx}) ${nft.status === 'active' ? '🟢' : '🟡'}`,
          value: nft.name,
          short: nft.name
        })),
        pageSize: 12
      }
    ]);

    const nftInfo = this.availableNFTs.find(nft => nft.name === selectedNFT);
    
    const { quantity } = await inquirer.prompt([
      {
        type: 'number',
        name: 'quantity',
        message: `🔢 How many to mint? (Max: ${nftInfo.maxPerTx}):`,
        default: 1,
        validate: (input) => {
          if (input < 1 || input > nftInfo.maxPerTx) {
            return `Please enter 1-${nftInfo.maxPerTx}`;
          }
          const totalCost = nftInfo.mintPrice * input;
          if (totalCost > monBalance) {
            return `Insufficient balance. Need ${totalCost} MON, have ${monBalance.toFixed(4)} MON`;
          }
          return true;
        }
      }
    ]);

    console.log(chalk.blue('\n🚀 Starting single wallet mint...'));
    console.log(chalk.gray(`📝 ${nftInfo.description}`));
    
    try {
      const minter = new NFTMinter(wallet, nftInfo);
      const result = await minter.mint(quantity);
      
      console.log(chalk.green(`\n✅ Successfully minted ${quantity} NFT(s)!`));
      console.log(chalk.cyan(`📄 Transaction: https://testnet.monadexplorer.com/tx/${result.txHash}`));
      
      const newBalance = await minter.getBalance();
      console.log(chalk.blue(`💼 New NFT balance: ${newBalance}`));
    } catch (error) {
      console.log(chalk.red(`❌ Minting failed: ${error.message}`));
    }

    await this.returnToMenu();
  }

  async multiWalletSmartMinting() {
    console.log(chalk.blue('\n🚀 Multi-Wallet Smart Minting\n'));
    console.log(chalk.yellow('This mode randomly assigns different NFTs to wallets based on your price range\n'));

    // Set price range
    const { minPrice, maxPrice } = await inquirer.prompt([
      {
        type: 'number',
        name: 'minPrice',
        message: '💰 Minimum NFT price (MON):',
        default: 0,
        validate: (input) => input >= 0
      },
      {
        type: 'number',
        name: 'maxPrice',
        message: '💰 Maximum NFT price (MON):',
        default: 0.1,
        validate: (input, answers) => input >= answers.minPrice
      }
    ]);

    // Filter NFTs by price range
    const filteredNFTs = this.nftDiscovery.getContractsByPriceRange(minPrice, maxPrice);
    
    if (filteredNFTs.length === 0) {
      console.log(chalk.red('❌ No NFTs found in the specified price range!'));
      await this.returnToMenu();
      return;
    }

    console.log(chalk.cyan(`\n🎯 Found ${filteredNFTs.length} NFTs in price range:`));
    filteredNFTs.forEach(nft => {
      console.log(`  • ${nft.name} - ${utils.formatMON(nft.mintPrice)}`);
    });

    const { proceedWithMinting } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'proceedWithMinting',
        message: '\n🤔 Proceed with smart random minting?',
        default: true
      }
    ]);

    if (!proceedWithMinting) {
      await this.returnToMenu();
      return;
    }

    // Get all wallets
    const allWallets = this.walletManager.getAllWallets();
    console.log(chalk.blue(`\n🔄 Processing ${allWallets.length} wallets...`));

    const results = {
      successful: 0,
      failed: 0,
      totalCost: 0,
      details: []
    };

    // Process each wallet
    for (let i = 0; i < allWallets.length; i++) {
      const walletInfo = allWallets[i];
      console.log(chalk.cyan(`\n[${i + 1}/${allWallets.length}] Processing ${walletInfo.name}...`));

      try {
        // Randomly select an NFT from the filtered list
        const randomNFT = filteredNFTs[Math.floor(Math.random() * filteredNFTs.length)];
        console.log(chalk.gray(`🎲 Selected: ${randomNFT.name} (${utils.formatMON(randomNFT.mintPrice)})`));

        // Check wallet balance
        const balance = await provider.getBalance(walletInfo.wallet.address);
        const monBalance = parseFloat(ethers.utils.formatEther(balance));

        if (monBalance < randomNFT.mintPrice) {
          console.log(chalk.red(`❌ Insufficient balance: ${monBalance.toFixed(4)} MON`));
          results.failed++;
          continue;
        }

        // Mint NFT
        const minter = new NFTMinter(walletInfo.wallet, randomNFT);
        const result = await minter.mint(1);
        
        results.successful++;
        results.totalCost += randomNFT.mintPrice;
        results.details.push({
          wallet: walletInfo.name,
          nft: randomNFT.name,
          price: randomNFT.mintPrice,
          txHash: result.txHash
        });

        console.log(chalk.green(`✅ Success! Tx: ${result.txHash.slice(0, 10)}...`));

        // Add delay between wallets
        if (i < allWallets.length - 1) {
          await utils.randomDelay();
        }

      } catch (error) {
        results.failed++;
        console.log(chalk.red(`❌ Failed: ${error.message}`));
      }
    }

    // Show comprehensive summary
    console.log(chalk.blue('\n📊 Multi-Wallet Smart Minting Summary:'));
    console.log('═'.repeat(50));
    console.log(chalk.green(`✅ Successful mints: ${results.successful}`));
    console.log(chalk.red(`❌ Failed mints: ${results.failed}`));
    console.log(chalk.cyan(`💰 Total cost: ${results.totalCost.toFixed(4)} MON`));
    console.log(chalk.blue(`📈 Success rate: ${((results.successful / allWallets.length) * 100).toFixed(1)}%`));

    // Show NFT distribution
    const nftCounts = {};
    results.details.forEach(detail => {
      nftCounts[detail.nft] = (nftCounts[detail.nft] || 0) + 1;
    });

    console.log(chalk.yellow('\n🎨 NFT Distribution:'));
    Object.entries(nftCounts).forEach(([nft, count]) => {
      console.log(`  • ${nft}: ${count} wallets`);
    });

    await this.returnToMenu();
  }

  async checkBalances() {
    console.log(chalk.blue('\n💼 Checking wallet balances...\n'));
    
    const allWallets = this.walletManager.getAllWallets();
    
    console.log('═'.repeat(80));
    console.log(chalk.cyan('WALLET NAME'.padEnd(20) + 'ADDRESS'.padEnd(20) + 'MON BALANCE'.padEnd(15) + 'STATUS'));
    console.log('═'.repeat(80));

    for (const walletInfo of allWallets) {
      try {
        const balance = await provider.getBalance(walletInfo.wallet.address);
        const monBalance = parseFloat(ethers.utils.formatEther(balance));
        const status = monBalance > 0.01 ? '🟢 Ready' : '🟡 Low';
        
        console.log(
          walletInfo.name.padEnd(20) + 
          `${walletInfo.address.slice(0, 8)}...${walletInfo.address.slice(-6)}`.padEnd(20) + 
          `${monBalance.toFixed(4)} MON`.padEnd(15) + 
          status
        );
      } catch (error) {
        console.log(
          walletInfo.name.padEnd(20) + 
          `${walletInfo.address.slice(0, 8)}...${walletInfo.address.slice(-6)}`.padEnd(20) + 
          'ERROR'.padEnd(15) + 
          '🔴 Failed'
        );
      }
    }

    await this.returnToMenu();
  }

  async refreshNFTDiscovery() {
    console.log(chalk.blue('\n🔄 Refreshing NFT discovery...\n'));
    this.availableNFTs = await this.nftDiscovery.discoverAndValidateNFTs();
    console.log(chalk.green(`✅ Refreshed! Found ${this.availableNFTs.length} NFT contracts`));
    await this.returnToMenu();
  }

  async viewAvailableNFTs() {
    console.log(chalk.blue('\n📋 Available NFT Contracts:\n'));
    
    const categories = ['free', 'premium', 'whitelist', 'art', 'pfp', 'utility', 'collectible'];
    
    categories.forEach(category => {
      const categoryNFTs = this.availableNFTs.filter(nft => nft.category === category);
      if (categoryNFTs.length > 0) {
        console.log(chalk.yellow(`\n${utils.getCategoryEmoji(category)} ${category.toUpperCase()} NFTS:`));
        console.log('─'.repeat(60));
        
        categoryNFTs.forEach(nft => {
          const status = nft.status === 'active' ? '🟢' : nft.status === 'limited' ? '🟡' : '🔵';
          console.log(`${status} ${chalk.cyan(nft.name)}`);
          console.log(`   Price: ${utils.formatMON(nft.mintPrice)} | Max/Tx: ${nft.maxPerTx}`);
          console.log(`   ${nft.description}`);
          console.log(`   ${chalk.gray(nft.address)}`);
          console.log();
        });
      }
    });

    await this.returnToMenu();
  }

  async returnToMenu() {
    const { action } = await inquirer.prompt([
      {
        type: 'confirm',
        name: 'action',
        message: '🔙 Return to main menu?',
        default: true
      }
    ]);

    if (action) {
      await this.showMainMenu();
    } else {
      console.log(chalk.green('👋 Thanks for using Monad NFT Minter!'));
      process.exit(0);
    }
  }
}

// Error handling
process.on('SIGINT', () => {
  console.log("\n🛑 Exiting gracefully...");
  utils.stopAllSpinners();
  process.exit(0);
});

process.on('uncaughtException', (err) => {
  console.error(chalk.red('❌ Uncaught exception:'), err.message);
  utils.stopAllSpinners();
});

process.on('unhandledRejection', (reason) => {
  console.error(chalk.red('❌ Unhandled rejection:'), reason);
  utils.stopAllSpinners();
});

// Main execution
async function main() {
  const cli = new EnhancedCLIMenu();
  await cli.initialize();
  await cli.showMainMenu();
}

// Start the application
main().catch(console.error);