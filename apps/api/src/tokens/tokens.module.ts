import { Module, Controller, Get, Param, Query, Inject } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaClient } from '@repo/database';
import { paginationSchema, tokenFilterSchema } from '@repo/api-client';

@ApiTags('tokens')
@Controller({ path: 'tokens', version: '1' })
class TokensController {
  constructor(
    @Inject('PRISMA_CLIENT') private prisma: PrismaClient,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get tokens list' })
  async getTokens(@Query() query: unknown) {
    const { page, limit, type, symbol } = tokenFilterSchema.parse(query);
    
    const where: Record<string, unknown> = {};
    if (type) where.type = type;
    if (symbol) where.symbol = { contains: symbol, mode: 'insensitive' };
    
    const [tokens, total] = await Promise.all([
      this.prisma.token.findMany({
        where,
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { transfersCount: 'desc' },
      }),
      this.prisma.token.count({ where }),
    ]);

    return {
      success: true,
      data: tokens,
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

  @Get(':address')
  @ApiOperation({ summary: 'Get token by address' })
  async getToken(@Param('address') address: string) {
    const token = await this.prisma.token.findUnique({
      where: { address: address.toLowerCase() },
    });

    if (!token) {
      return { success: false, error: { code: 'NOT_FOUND', message: 'Token not found' } };
    }

    return { success: true, data: token };
  }

  @Get(':address/transfers')
  @ApiOperation({ summary: 'Get token transfers' })
  async getTokenTransfers(@Param('address') address: string, @Query() query: unknown) {
    const { page, limit } = paginationSchema.parse(query);
    
    const [transfers, total] = await Promise.all([
      this.prisma.tokenTransfer.findMany({
        where: { tokenAddress: address.toLowerCase() },
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { timestamp: 'desc' },
      }),
      this.prisma.tokenTransfer.count({
        where: { tokenAddress: address.toLowerCase() },
      }),
    ]);

    return {
      success: true,
      data: transfers,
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

  @Get(':address/holders')
  @ApiOperation({ summary: 'Get token holders' })
  async getTokenHolders(@Param('address') address: string) {
    // Get all transfers to calculate balances
    const transfers = await this.prisma.tokenTransfer.findMany({
      where: { tokenAddress: address.toLowerCase() },
    });

    const balances = new Map<string, bigint>();
    
    for (const transfer of transfers) {
      const value = BigInt(transfer.value);
      const from = transfer.from.toLowerCase();
      const to = transfer.to.toLowerCase();
      
      const fromBalance = balances.get(from) || 0n;
      balances.set(from, fromBalance - value);
      
      const toBalance = balances.get(to) || 0n;
      balances.set(to, toBalance + value);
    }

    const holders = Array.from(balances.entries())
      .filter(([, balance]) => balance > 0n)
      .map(([address, balance]) => ({ address, balance: balance.toString() }))
      .sort((a, b) => (BigInt(b.balance) > BigInt(a.balance) ? 1 : -1));

    return {
      success: true,
      data: holders,
      total: holders.length,
    };
  }
}

@ApiTags('token-transfers')
@Controller({ path: 'token-transfers', version: '1' })
class TokenTransfersController {
  constructor(
    @Inject('PRISMA_CLIENT') private prisma: PrismaClient,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get all token transfers' })
  async getTokenTransfers(@Query() query: unknown) {
    const { page, limit } = paginationSchema.parse(query);
    
    const [transfers, total] = await Promise.all([
      this.prisma.tokenTransfer.findMany({
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { timestamp: 'desc' },
        include: { token: true },
      }),
      this.prisma.tokenTransfer.count(),
    ]);

    return {
      success: true,
      data: transfers,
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
  @ApiOperation({ summary: 'Get token transfers by address' })
  async getTransfersByAddress(@Param('address') address: string, @Query() query: unknown) {
    const { page, limit } = paginationSchema.parse(query);
    
    const [transfers, total] = await Promise.all([
      this.prisma.tokenTransfer.findMany({
        where: {
          OR: [
            { from: { equals: address, mode: 'insensitive' } },
            { to: { equals: address, mode: 'insensitive' } },
          ],
        },
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { timestamp: 'desc' },
        include: { token: true },
      }),
      this.prisma.tokenTransfer.count({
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
      data: transfers,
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
  controllers: [TokensController, TokenTransfersController],
})
export class TokensModule {}
