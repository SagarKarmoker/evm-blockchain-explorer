import { Module, Controller, Get, Inject } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaClient } from '@repo/database';
import { EVMProvider } from '@repo/evm-provider';

@ApiTags('stats')
@Controller({ path: 'stats', version: '1' })
class StatsController {
  constructor(
    @Inject('PRISMA_CLIENT') private prisma: PrismaClient,
    @Inject('EVM_PROVIDER') private provider: EVMProvider,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get blockchain overview stats' })
  async getStats() {
    const [
      latestBlock,
      totalBlocks,
      totalTransactions,
      totalAddresses,
      totalContracts,
      totalTokens,
      gasPrice,
    ] = await Promise.all([
      this.prisma.block.findFirst({ orderBy: { number: 'desc' } }),
      this.prisma.block.count(),
      this.prisma.transaction.count(),
      this.prisma.address.count(),
      this.prisma.contract.count(),
      this.prisma.token.count(),
      this.provider.getGasPrice().catch(() => 0n),
    ]);

    // Calculate daily transactions (last 24 hours)
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const dailyTransactions = await this.prisma.transaction.count({
      where: {
        block: {
          timestamp: { gte: oneDayAgo },
        },
      },
    });

    return {
      success: true,
      data: {
        currentBlock: latestBlock?.number || 0,
        totalBlocks,
        totalTransactions,
        totalAddresses,
        totalContracts,
        totalTokens,
        dailyTransactions,
        gasPrice: gasPrice.toString(),
        network: this.provider.getChainConfig(),
      },
    };
  }

  @Get('charts')
  @ApiOperation({ summary: 'Get chart data for analytics' })
  async getCharts() {
    const days = 30;
    const startDate = new Date(Date.now() - days * 24 * 60 * 60 * 1000);

    // Get daily transaction counts
    const dailyTxs = await this.prisma.$queryRaw`
      SELECT 
        DATE(b.timestamp) as date,
        COUNT(*) as count
      FROM transactions t
      JOIN blocks b ON t.block_hash = b.hash
      WHERE b.timestamp >= ${startDate}
      GROUP BY DATE(b.timestamp)
      ORDER BY date ASC
    `;

    // Get daily block counts
    const dailyBlocks = await this.prisma.$queryRaw`
      SELECT 
        DATE(timestamp) as date,
        COUNT(*) as count,
        AVG(gas_used::numeric) as avg_gas_used
      FROM blocks
      WHERE timestamp >= ${startDate}
      GROUP BY DATE(timestamp)
      ORDER BY date ASC
    `;

    return {
      success: true,
      data: {
        transactions: dailyTxs,
        blocks: dailyBlocks,
      },
    };
  }
}

@Module({
  controllers: [StatsController],
})
export class StatsModule {}
