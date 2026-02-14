import { ethers } from 'ethers';
import { ChainId, type ChainConfig } from '@repo/types';

export interface ProviderConfig {
  rpcUrl: string;
  chainId: ChainId;
  apiKey?: string;
}

export class EVMProvider {
  private provider: ethers.JsonRpcProvider;
  private chainId: ChainId;
  private chainConfig: ChainConfig;

  constructor(config: ProviderConfig) {
    this.chainId = config.chainId;
    this.provider = new ethers.JsonRpcProvider(config.rpcUrl);
    this.chainConfig = this.buildChainConfig(config.chainId);
  }

  static create(config: ProviderConfig): EVMProvider {
    return new EVMProvider(config);
  }

  getProvider(): ethers.JsonRpcProvider {
    return this.provider;
  }

  getChainId(): ChainId {
    return this.chainId;
  }

  getChainConfig(): ChainConfig {
    return this.chainConfig;
  }

  async getBlockNumber(): Promise<number> {
    return this.provider.getBlockNumber();
  }

  async getBlock(blockNumber: number | 'latest'): Promise<ethers.Block | null> {
    return this.provider.getBlock(blockNumber);
  }

  async getBlockWithTransactions(
    blockNumber: number | 'latest',
  ): Promise<ethers.Block | null> {
    return this.provider.getBlock(blockNumber, true);
  }

  async getTransaction(hash: string): Promise<ethers.TransactionResponse | null> {
    return this.provider.getTransaction(hash);
  }

  async getTransactionReceipt(hash: string): Promise<ethers.TransactionReceipt | null> {
    return this.provider.getTransactionReceipt(hash);
  }

  async getBalance(address: string): Promise<bigint> {
    return this.provider.getBalance(address);
  }

  async getCode(address: string): Promise<string> {
    return this.provider.getCode(address);
  }

  async getNonce(address: string): Promise<number> {
    return this.provider.getTransactionCount(address);
  }

  async getGasPrice(): Promise<bigint> {
    return this.provider.getFeeData().then((fee) => fee.gasPrice ?? 0n);
  }

  async call(transaction: ethers.TransactionRequest): Promise<string> {
    return this.provider.call(transaction);
  }

  async getLogs(filter: ethers.Filter): Promise<ethers.Log[]> {
    return this.provider.getLogs(filter);
  }

  async getNetwork(): Promise<ethers.Network> {
    return this.provider.getNetwork();
  }

  onBlock(callback: (blockNumber: number) => void): void {
    this.provider.on('block', callback);
  }

  removeAllListeners(): void {
    this.provider.removeAllListeners();
  }

  private buildChainConfig(chainId: ChainId): ChainConfig {
    const configs: Partial<Record<ChainId, ChainConfig>> = {
      [ChainId.MAINNET]: {
        id: ChainId.MAINNET,
        name: 'Ethereum Mainnet',
        rpcUrl: 'https://eth-mainnet.g.alchemy.com/v2/',
        nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
        blockExplorerUrl: 'https://etherscan.io',
        isTestnet: false,
      },
      [ChainId.GOERLI]: {
        id: ChainId.GOERLI,
        name: 'Goerli Testnet',
        rpcUrl: 'https://eth-goerli.g.alchemy.com/v2/',
        nativeCurrency: { name: 'Goerli Ether', symbol: 'ETH', decimals: 18 },
        blockExplorerUrl: 'https://goerli.etherscan.io',
        isTestnet: true,
      },
      [ChainId.SEPOLIA]: {
        id: ChainId.SEPOLIA,
        name: 'Sepolia Testnet',
        rpcUrl: 'https://eth-sepolia.g.alchemy.com/v2/',
        nativeCurrency: { name: 'Sepolia Ether', symbol: 'ETH', decimals: 18 },
        blockExplorerUrl: 'https://sepolia.etherscan.io',
        isTestnet: true,
      },
      [ChainId.HOLESKY]: {
        id: ChainId.HOLESKY,
        name: 'Holesky Testnet',
        rpcUrl: 'https://eth-holesky.g.alchemy.com/v2/',
        nativeCurrency: { name: 'Holesky Ether', symbol: 'ETH', decimals: 18 },
        blockExplorerUrl: 'https://holesky.etherscan.io',
        isTestnet: true,
      },
      [ChainId.POLYGON]: {
        id: ChainId.POLYGON,
        name: 'Polygon Mainnet',
        rpcUrl: 'https://polygon-mainnet.g.alchemy.com/v2/',
        nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
        blockExplorerUrl: 'https://polygonscan.com',
        isTestnet: false,
      },
      [ChainId.MUMBAI]: {
        id: ChainId.MUMBAI,
        name: 'Mumbai Testnet',
        rpcUrl: 'https://polygon-mumbai.g.alchemy.com/v2/',
        nativeCurrency: { name: 'MATIC', symbol: 'MATIC', decimals: 18 },
        blockExplorerUrl: 'https://mumbai.polygonscan.com',
        isTestnet: true,
      },
      [ChainId.ARBITRUM]: {
        id: ChainId.ARBITRUM,
        name: 'Arbitrum One',
        rpcUrl: 'https://arb-mainnet.g.alchemy.com/v2/',
        nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
        blockExplorerUrl: 'https://arbiscan.io',
        isTestnet: false,
      },
      [ChainId.OPTIMISM]: {
        id: ChainId.OPTIMISM,
        name: 'Optimism',
        rpcUrl: 'https://opt-mainnet.g.alchemy.com/v2/',
        nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
        blockExplorerUrl: 'https://optimistic.etherscan.io',
        isTestnet: false,
      },
      [ChainId.BASE]: {
        id: ChainId.BASE,
        name: 'Base',
        rpcUrl: 'https://base-mainnet.g.alchemy.com/v2/',
        nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
        blockExplorerUrl: 'https://basescan.org',
        isTestnet: false,
      },
      [ChainId.BSC]: {
        id: ChainId.BSC,
        name: 'BNB Smart Chain',
        rpcUrl: 'https://bnb-mainnet.g.alchemy.com/v2/',
        nativeCurrency: { name: 'BNB', symbol: 'BNB', decimals: 18 },
        blockExplorerUrl: 'https://bscscan.com',
        isTestnet: false,
      },
      [ChainId.LOCAL]: {
        id: ChainId.LOCAL,
        name: 'Local Network',
        rpcUrl: 'http://localhost:8545',
        nativeCurrency: { name: 'Ether', symbol: 'ETH', decimals: 18 },
        isTestnet: true,
      },
    };

    return (
      configs[chainId] || {
        id: chainId,
        name: `Chain ${chainId}`,
        rpcUrl: '',
        nativeCurrency: { name: 'Unknown', symbol: 'UNK', decimals: 18 },
        isTestnet: true,
      }
    );
  }
}
