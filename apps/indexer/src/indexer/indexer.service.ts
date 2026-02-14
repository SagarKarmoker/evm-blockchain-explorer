import { Injectable, Inject } from '@nestjs/common';
import { PrismaClient } from '@repo/database';
import { EVMProvider } from '@repo/evm-provider';
import { formatBlock, formatTransaction, formatLog, parseTokenTransfer } from '@repo/evm-provider';

@Injectable()
export class IndexerService {
  constructor(
    @Inject('PRISMA_CLIENT') private prisma: PrismaClient,
    @Inject('EVM_PROVIDER') private provider: EVMProvider,
  ) {}

  async indexBlock(blockNumber: number): Promise<void> {
    const startTime = Date.now();
    
    try {
      // Fetch block with transactions
      const block = await this.provider.getBlockWithTransactions(blockNumber);
      if (!block) {
        throw new Error(`Block ${blockNumber} not found`);
      }

      const formattedBlock = formatBlock(block);

      // Use transaction to ensure atomicity
      await this.prisma.$transaction(async (tx) => {
        // Insert block
        await tx.block.create({
          data: {
            hash: formattedBlock.hash,
            number: formattedBlock.number,
            timestamp: formattedBlock.timestamp,
            parentHash: formattedBlock.parentHash,
            nonce: formattedBlock.nonce,
            difficulty: formattedBlock.difficulty?.toString(),
            gasLimit: formattedBlock.gasLimit.toString(),
            gasUsed: formattedBlock.gasUsed.toString(),
            miner: formattedBlock.miner.toLowerCase(),
            extraData: formattedBlock.extraData,
            baseFeePerGas: formattedBlock.baseFeePerGas?.toString(),
            size: formattedBlock.size,
            transactionCount: formattedBlock.transactionCount,
          },
        });

        // Process each transaction
        for (const txHash of block.transactions) {
          if (typeof txHash !== 'string') {
            console.warn(`Skipping invalid transaction hash in block #${blockNumber}`);
            continue;
          }
          await this.processTransaction(tx, txHash);
        }

        // Update miner address
        await this.updateAddress(tx, formattedBlock.miner.toLowerCase());
      });

      console.log(`✅ Indexed block #${blockNumber} in ${Date.now() - startTime}ms`);

    } catch (error) {
      console.error(`❌ Failed to index block ${blockNumber}:`, error);
      throw error;
    }
  }

  private async processTransaction(
    tx: any,
    txHash: string,
  ): Promise<void> {
    try {
      // Fetch the full transaction
      const txResponse = await this.provider.getTransaction(txHash);
      if (!txResponse) {
        console.warn(`Could not fetch transaction ${txHash}`);
        return;
      }
      
      let receipt = null;
      try {
        receipt = await this.provider.getTransactionReceipt(txHash);
      } catch (receiptError) {
        console.warn(`Could not fetch receipt for tx ${txHash}:`, receiptError);
      }
      
      const formattedTx = formatTransaction(txResponse, receipt || undefined);

      // Insert transaction
      await tx.transaction.create({
        data: {
          hash: formattedTx.hash,
          blockHash: formattedTx.blockHash,
          blockNumber: formattedTx.blockNumber,
          transactionIndex: formattedTx.transactionIndex,
          from: formattedTx.from.toLowerCase(),
          to: formattedTx.to?.toLowerCase() || null,
          value: formattedTx.value.toString(),
          gasPrice: formattedTx.gasPrice?.toString(),
          gasLimit: formattedTx.gasLimit.toString(),
          gasUsed: formattedTx.gasUsed?.toString(),
          nonce: formattedTx.nonce,
          input: formattedTx.input,
          status: formattedTx.status === 'success' ? 'SUCCESS' : formattedTx.status === 'failed' ? 'FAILED' : 'PENDING',
          contractAddress: formattedTx.contractAddress?.toLowerCase() || null,
          cumulativeGasUsed: formattedTx.cumulativeGasUsed?.toString(),
          effectiveGasPrice: formattedTx.effectiveGasPrice?.toString(),
        },
      });

      // Update addresses
      await this.updateAddress(tx, formattedTx.from.toLowerCase());
      if (formattedTx.to) {
        await this.updateAddress(tx, formattedTx.to.toLowerCase());
      }

      // Handle contract creation
      if (formattedTx.contractAddress) {
        await this.processContractCreation(tx, formattedTx);
      }

      // Process logs and token transfers
      if (receipt?.logs) {
        for (const log of receipt.logs) {
          await this.processLog(tx, log, formattedTx.blockNumber);
        }
      }

    } catch (error) {
      console.error(`Error processing transaction ${txHash}:`, error);
    }
  }

  private async processLog(
    tx: any,
    log: any,
    blockNumber: number,
  ): Promise<void> {
    try {
      // Insert log
      await tx.log.create({
        data: {
          address: log.address.toLowerCase(),
          topics: log.topics,
          data: log.data,
          blockNumber,
          transactionHash: log.transactionHash,
          transactionIndex: log.transactionIndex,
          blockHash: log.blockHash,
          logIndex: log.index,
          removed: false,
        },
      });

      // Parse token transfers
      const tokenTransfer = parseTokenTransfer(formatLog(log));
      if (tokenTransfer) {
        // Ensure token exists
        await this.ensureTokenExists(tx, log.address.toLowerCase(), tokenTransfer.tokenType);

        // Insert token transfer
        await tx.tokenTransfer.create({
          data: {
            transactionHash: tokenTransfer.transactionHash,
            logIndex: tokenTransfer.logIndex,
            from: tokenTransfer.from.toLowerCase(),
            to: tokenTransfer.to.toLowerCase(),
            value: tokenTransfer.value.toString(),
            tokenAddress: tokenTransfer.tokenAddress.toLowerCase(),
            tokenId: tokenTransfer.tokenId,
            blockNumber,
            timestamp: new Date(),
            tokenType: tokenTransfer.tokenType,
          },
        });

        // Update token transfer count
        await tx.token.update({
          where: { address: tokenTransfer.tokenAddress.toLowerCase() },
          data: {
            transfersCount: { increment: 1 },
          },
        });
      }

    } catch (error) {
      console.error(`Error processing log:`, error);
    }
  }

  private async processContractCreation(
    tx: any,
    formattedTx: any,
  ): Promise<void> {
    try {
      const code = await this.provider.getCode(formattedTx.contractAddress);
      
      await tx.contract.create({
        data: {
          address: formattedTx.contractAddress.toLowerCase(),
          creator: formattedTx.from.toLowerCase(),
          creationTransactionHash: formattedTx.hash,
          creationBlockNumber: formattedTx.blockNumber,
          creationTimestamp: new Date(),
          bytecode: code,
          verified: false,
        },
      });

      // Mark address as contract
      await tx.address.update({
        where: { address: formattedTx.contractAddress.toLowerCase() },
        data: { isContract: true, contractCode: code },
      });

    } catch (error) {
      console.error(`Error processing contract creation:`, error);
    }
  }

  private async ensureTokenExists(
    tx: any,
    address: string,
    type: 'ERC20' | 'ERC721' | 'ERC1155',
  ): Promise<void> {
    const existing = await tx.token.findUnique({
      where: { address: address.toLowerCase() },
    });

    if (existing) return;

    try {
      // Try to fetch token info from contract
      const tokenInfo = await this.fetchTokenInfo(address, type);

      await tx.token.create({
        data: {
          address: address.toLowerCase(),
          name: tokenInfo.name || 'Unknown Token',
          symbol: tokenInfo.symbol || 'UNKNOWN',
          decimals: tokenInfo.decimals || 18,
          totalSupply: tokenInfo.totalSupply?.toString() || '0',
          type,
        },
      });

    } catch (error) {
      // Create placeholder token if fetch fails
      await tx.token.create({
        data: {
          address: address.toLowerCase(),
          name: 'Unknown Token',
          symbol: 'UNKNOWN',
          decimals: 18,
          totalSupply: '0',
          type,
        },
      });
    }
  }

  private async fetchTokenInfo(
    address: string,
    type: 'ERC20' | 'ERC721' | 'ERC1155',
  ): Promise<{ name?: string; symbol?: string; decimals?: number; totalSupply?: bigint }> {
    const info: { name?: string; symbol?: string; decimals?: number; totalSupply?: bigint } = {};

    try {
      const provider = this.provider.getProvider();
      
      // ERC20/ERC721 common functions
      const abi = [
        'function name() view returns (string)',
        'function symbol() view returns (string)',
        'function decimals() view returns (uint8)',
        'function totalSupply() view returns (uint256)',
      ];

      const contract = new (await import('ethers')).Contract(address, abi, provider);

      try {
        info.name = await contract.name();
      } catch (e) {
        // Some tokens might not have name
      }

      try {
        info.symbol = await contract.symbol();
      } catch (e) {
        // Some tokens might not have symbol
      }

      if (type === 'ERC20') {
        try {
          info.decimals = await contract.decimals();
        } catch (e) {
          info.decimals = 18;
        }

        try {
          info.totalSupply = await contract.totalSupply();
        } catch (e) {
          info.totalSupply = 0n;
        }
      }

    } catch (error) {
      console.error(`Error fetching token info for ${address}:`, error);
    }

    return info;
  }

  private async updateAddress(tx: any, address: string): Promise<void> {
    const now = new Date();
    
    await tx.address.upsert({
      where: { address },
      update: {
        lastActivityAt: now,
        transactionCount: { increment: 1 },
      },
      create: {
        address,
        firstSeenAt: now,
        lastActivityAt: now,
        transactionCount: 1,
        isContract: false,
      },
    });
  }
}
