

export interface Block {
  hash: string;
  number: number;
  timestamp: Date;
  parentHash: string;
  nonce?: string;
  difficulty?: bigint;
  gasLimit: bigint;
  gasUsed: bigint;
  miner: string;
  extraData?: string;
  baseFeePerGas?: bigint;
  transactionCount: number;
  size?: number;
  transactions?: Transaction[];
}

export interface Transaction {
  hash: string;
  blockHash: string;
  blockNumber: number;
  transactionIndex: number;
  from: string;
  to: string | null;
  value: bigint;
  gasPrice?: bigint;
  gasLimit: bigint;
  gasUsed?: bigint;
  nonce: number;
  input: string;
  status?: 'success' | 'failed' | 'pending';
  contractAddress?: string | null;
  cumulativeGasUsed?: bigint;
  effectiveGasPrice?: bigint;
  logs?: Log[];
  timestamp?: Date;
}

export interface Log {
  address: string;
  topics: string[];
  data: string;
  blockNumber: number;
  transactionHash: string;
  transactionIndex: number;
  blockHash: string;
  logIndex: number;
  removed?: boolean;
}

export interface AddressInfo {
  address: string;
  balance: bigint;
  nonce: number;
  transactionCount: number;
  isContract: boolean;
  contractCode?: string;
  firstSeenAt?: Date;
  lastActivityAt?: Date;
}

export interface TokenTransfer {
  transactionHash: string;
  logIndex: number;
  from: string;
  to: string;
  value: bigint;
  tokenAddress: string;
  tokenName?: string;
  tokenSymbol?: string;
  tokenDecimals?: number;
  blockNumber: number;
  timestamp: Date;
  tokenType: 'ERC20' | 'ERC721' | 'ERC1155';
  tokenId?: string;
}

export interface Contract {
  address: string;
  creator: string;
  creationTransactionHash: string;
  creationBlockNumber: number;
  creationTimestamp: Date;
  bytecode?: string;
  abi?: string;
  verified: boolean;
  verifiedAt?: Date;
  compilerVersion?: string;
  optimizationEnabled?: boolean;
  runs?: number;
  sourceCode?: string;
  contractName?: string;
}

export enum TokenType {
  ERC20 = 'ERC20',
  ERC721 = 'ERC721',
  ERC1155 = 'ERC1155',
}

export interface Token {
  address: string;
  name: string;
  symbol: string;
  decimals: number;
  totalSupply: bigint;
  type: TokenType;
  holdersCount?: number;
  transfersCount?: number;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface BlockchainStats {
  currentBlock: number;
  averageBlockTime: number;
  totalTransactions: number;
  totalAddresses: number;
  totalContracts: number;
  dailyTransactions: number;
  networkHashrate?: bigint;
  gasPrice: bigint;
}

export enum ChainId {
  MAINNET = 1,
  GOERLI = 5,
  SEPOLIA = 11155111,
  HOLESKY = 17000,
  POLYGON = 137,
  MUMBAI = 80001,
  ARBITRUM = 42161,
  ARBITRUM_GOERLI = 421613,
  OPTIMISM = 10,
  OPTIMISM_GOERLI = 420,
  BASE = 8453,
  BASE_GOERLI = 84531,
  GNOSIS = 100,
  AVALANCHE = 43114,
  FANTOM = 250,
  BSC = 56,
  LOCAL = 1337,
}

export interface ChainConfig {
  id: ChainId;
  name: string;
  rpcUrl: string;
  nativeCurrency: {
    name: string;
    symbol: string;
    decimals: number;
  };
  blockExplorerUrl?: string;
  isTestnet: boolean;
}
