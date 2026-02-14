import { Module, Controller, Get, Param, Query, Inject } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaClient } from '@repo/database';
import { paginationSchema } from '@repo/api-client';

@ApiTags('transactions')
@Controller({ path: 'transactions', version: '1' })
class TransactionsController {
  constructor(
    @Inject('PRISMA_CLIENT') private prisma: PrismaClient,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get transactions list' })
  async getTransactions(@Query() query: unknown) {
    const { page, limit } = paginationSchema.parse(query);
    
    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { blockNumber: 'desc' },
        include: { block: { select: { timestamp: true } } },
      }),
      this.prisma.transaction.count(),
    ]);

    return {
      success: true,
      data: transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  @Get(':hash')
  @ApiOperation({ summary: 'Get transaction by hash' })
  async getTransaction(@Param('hash') hash: string) {
    const transaction = await this.prisma.transaction.findUnique({
      where: { hash },
      include: {
        block: true,
        logs: true,
        tokenTransfers: { include: { token: true } },
      },
    });

    if (!transaction) {
      return { success: false, error: { code: 'NOT_FOUND', message: 'Transaction not found' } };
    }

    return { success: true, data: transaction };
  }

  @Get('block/:blockNumber')
  @ApiOperation({ summary: 'Get transactions by block' })
  async getTransactionsByBlock(@Param('blockNumber') blockNumber: string, @Query() query: unknown) {
    const { page, limit } = paginationSchema.parse(query);
    
    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where: { blockNumber: parseInt(blockNumber) },
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { transactionIndex: 'asc' },
      }),
      this.prisma.transaction.count({ where: { blockNumber: parseInt(blockNumber) } }),
    ]);

    return {
      success: true,
      data: transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }

  @Get('address/:address')
  @ApiOperation({ summary: 'Get transactions by address' })
  async getTransactionsByAddress(@Param('address') address: string, @Query() query: unknown) {
    const { page, limit } = paginationSchema.parse(query);
    
    const [transactions, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where: {
          OR: [
            { from: { equals: address, mode: 'insensitive' } },
            { to: { equals: address, mode: 'insensitive' } },
          ],
        },
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { blockNumber: 'desc' },
      }),
      this.prisma.transaction.count({
        where: {
          OR: [
            { from: { equals: address, mode: 'insensitive' } },
            { to: { equals: address, mode: 'insensitive' } },
          ],
        },
      }),
    ]);

    return {
      success: true,
      data: transactions,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
        hasNext: page * limit < total,
        hasPrev: page > 1,
      },
    };
  }
}

@Module({
  controllers: [TransactionsController],
})
export class TransactionsModule {}
