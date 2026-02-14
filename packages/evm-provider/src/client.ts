import { createPublicClient, http, PublicClient, Chain } from 'viem';
import { mainnet, goerli, sepolia, holesky, polygon, polygonMumbai, arbitrum, optimism, base, bsc } from 'viem/chains';
import { ChainId } from '@repo/types';

export interface ViemClientConfig {
  rpcUrl: string;
  chainId: ChainId;
}

export class ViemClient {
  private client: PublicClient;
  private chainId: ChainId;

  constructor(config: ViemClientConfig) {
    this.chainId = config.chainId;
    const chain = this.getViemChain(config.chainId);
    
    this.client = createPublicClient({
      chain,
      transport: http(config.rpcUrl),
    });
  }

  static create(config: ViemClientConfig): ViemClient {
    return new ViemClient(config);
  }

  getClient(): PublicClient {
    return this.client;
  }

  getChainId(): ChainId {
    return this.chainId;
  }

  private getViemChain(chainId: ChainId): Chain {
    const chainMap: Record<ChainId, Chain> = {
      [ChainId.MAINNET]: mainnet,
      [ChainId.GOERLI]: goerli,
      [ChainId.SEPOLIA]: sepolia,
      [ChainId.HOLESKY]: holesky,
      [ChainId.POLYGON]: polygon,
      [ChainId.MUMBAI]: polygonMumbai,
      [ChainId.ARBITRUM]: arbitrum,
      [ChainId.OPTIMISM]: optimism,
      [ChainId.BASE]: base,
      [ChainId.BSC]: bsc,
      [ChainId.LOCAL]: mainnet, // Fallback
      [ChainId.ARBITRUM_GOERLI]: mainnet,
      [ChainId.OPTIMISM_GOERLI]: mainnet,
      [ChainId.BASE_GOERLI]: mainnet,
      [ChainId.GNOSIS]: mainnet,
      [ChainId.AVALANCHE]: mainnet,
      [ChainId.FANTOM]: mainnet,
    };

    return chainMap[chainId] || mainnet;
  }
}
