import { Module, Injectable, Inject, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { InjectQueue, BullModule } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaClient } from '@repo/database';
import { EVMProvider } from '@repo/evm-provider';
import { IndexerService } from './indexer.service';
import { BlockProcessor } from './block.processor';

@Injectable()
class IndexerScheduler {
  constructor(
    @Inject('PRISMA_CLIENT') private prisma: PrismaClient,
    @Inject('EVM_PROVIDER') private provider: EVMProvider,
    @InjectQueue('blocks') private blockQueue: Queue,
  ) {}

  @Cron(CronExpression.EVERY_10_SECONDS)
  async syncBlocks() {
    try {
      const chainId = Number(this.provider.getChainId());
      const currentBlockNumber = await this.provider.getBlockNumber();

      // Get indexer state
      const state = await this.prisma.indexerState.findUnique({
        where: { chainId },
      });

      const startingBlock = state?.startingBlock || 0;
      const lastIndexedBlock = Math.max(state?.lastIndexedBlock || 0, startingBlock);

      // Ensure we don't sync before the starting block
      const effectiveCurrentBlock = Math.max(currentBlockNumber, startingBlock);
      const blocksBehind = effectiveCurrentBlock - lastIndexedBlock;

      if (blocksBehind <= 0) {
        return;
      }

      console.log(`📦 Syncing ${blocksBehind} blocks behind. Current: ${currentBlockNumber}, Last indexed: ${lastIndexedBlock}, Starting from: ${startingBlock}`);

      // Queue blocks for processing (batch of 10 at a time)
      const batchSize = 10;
      const toProcess = Math.min(blocksBehind, batchSize);

      for (let i = 1; i <= toProcess; i++) {
        const blockNumber = lastIndexedBlock + i;
        await this.blockQueue.add('process-block', { blockNumber }, {
          attempts: 3,
          backoff: {
            type: 'exponential',
            delay: 1000,
          },
        });
      }

      // Update indexer state
      await this.prisma.indexerState.upsert({
        where: { chainId },
        update: {
          lastIndexedBlock: lastIndexedBlock + toProcess,
          lastIndexedAt: new Date(),
        },
        create: {
          chainId: chainId,
          lastIndexedBlock: lastIndexedBlock + toProcess,
          startingBlock: startingBlock,
        },
      });

    } catch (error) {
      console.error('Error syncing blocks:', error);
    }
  }
}

@Module({
  imports: [
    BullModule.registerQueue({
      name: 'blocks',
    }),
  ],
  providers: [IndexerService, BlockProcessor, IndexerScheduler],
})
export class IndexerModule implements OnModuleInit, OnModuleDestroy {
  constructor(
    @Inject('PRISMA_CLIENT') private prisma: PrismaClient,
    @Inject('EVM_PROVIDER') private provider: EVMProvider,
  ) {}

  async onModuleInit() {
    console.log('🔄 Initializing indexer...');

    const chainId = Number(this.provider.getChainId());

    // Ensure indexer state exists
    const state = await this.prisma.indexerState.upsert({
      where: { chainId },
      update: {},
      create: {
        chainId: chainId,
        lastIndexedBlock: 0,
        startingBlock: 0,
      },
    });

    console.log(`✅ Indexer ready for chain ${chainId}`);
    console.log(`   Starting block: ${state.startingBlock}`);
    console.log(`   Last indexed: ${state.lastIndexedBlock}`);
  }

  async onModuleDestroy() {
    console.log('🛑 Shutting down indexer...');
  }
}
