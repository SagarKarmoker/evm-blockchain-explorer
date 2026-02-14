import { Module, Controller, Get, Post, Body, Inject } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaClient } from '@repo/database';
import { EVMProvider } from '@repo/evm-provider';

class UpdateStartingBlockDto {
  startingBlock!: number;
}

@ApiTags('admin')
@Controller({ path: 'admin/indexer', version: '1' })
class AdminIndexerController {
  constructor(
    @Inject('PRISMA_CLIENT') private prisma: PrismaClient,
    @Inject('EVM_PROVIDER') private provider: EVMProvider,
  ) {}

  @Get('config')
  @ApiOperation({ summary: 'Get indexer configuration' })
  async getConfig() {
    const chainId = Number(this.provider.getChainId());
    const currentBlock = await this.provider.getBlockNumber();
    
    const state = await this.prisma.indexerState.findUnique({
      where: { chainId },
    });

    return {
      success: true,
      data: {
        chainId,
        currentBlock,
        lastIndexedBlock: state?.lastIndexedBlock || 0,
        isIndexing: state?.isIndexing || false,
        startingBlock: state?.startingBlock || 0,
      },
    };
  }

  @Post('starting-block')
  @ApiOperation({ summary: 'Set starting block for sync' })
  async setStartingBlock(@Body() body: UpdateStartingBlockDto) {
    const chainId = Number(this.provider.getChainId());
    const currentBlock = await this.provider.getBlockNumber();
    
    // Validate the starting block
    if (body.startingBlock < 0) {
      return {
        success: false,
        error: { code: 'INVALID_BLOCK', message: 'Starting block must be >= 0' },
      };
    }

    if (body.startingBlock > currentBlock) {
      return {
        success: false,
        error: { 
          code: 'INVALID_BLOCK', 
          message: `Starting block cannot be greater than current block (${currentBlock})` 
        },
      };
    }

    // Update or create indexer state with new starting block
    await this.prisma.indexerState.upsert({
      where: { chainId },
      update: {
        startingBlock: body.startingBlock,
        lastIndexedBlock: body.startingBlock,
      },
      create: {
        chainId,
        startingBlock: body.startingBlock,
        lastIndexedBlock: body.startingBlock,
      },
    });

    return {
      success: true,
      data: {
        chainId,
        startingBlock: body.startingBlock,
        message: `Indexer will start syncing from block ${body.startingBlock}`,
      },
    };
  }

  @Post('reset')
  @ApiOperation({ summary: 'Reset indexer to starting block' })
  async resetIndexer() {
    const chainId = Number(this.provider.getChainId());
    
    const state = await this.prisma.indexerState.findUnique({
      where: { chainId },
    });

    const startingBlock = state?.startingBlock || 0;

    await this.prisma.indexerState.update({
      where: { chainId },
      data: {
        lastIndexedBlock: startingBlock,
        isIndexing: false,
      },
    });

    return {
      success: true,
      data: {
        chainId,
        resetToBlock: startingBlock,
        message: `Indexer reset to block ${startingBlock}`,
      },
    };
  }
}

@Module({
  controllers: [AdminIndexerController],
})
export class AdminIndexerModule {}
