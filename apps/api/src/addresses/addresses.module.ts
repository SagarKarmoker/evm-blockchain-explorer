import { Module, Controller, Get, Param, Query, Inject } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaClient } from '@repo/database';
import { EVMProvider } from '@repo/evm-provider';
import { paginationSchema } from '@repo/api-client';

@ApiTags('addresses')
@Controller({ path: 'addresses', version: '1' })
class AddressesController {
  constructor(
    @Inject('PRISMA_CLIENT') private prisma: PrismaClient,
    @Inject('EVM_PROVIDER') private provider: EVMProvider,
  ) {}

  @Get(':address')
  @ApiOperation({ summary: 'Get address details' })
  async getAddress(@Param('address') address: string) {
    const [dbAddress, balance, code, nonce] = await Promise.all([
      this.prisma.address.findUnique({
        where: { address: address.toLowerCase() },
      }),
      this.provider.getBalance(address).catch(() => 0n),
      this.provider.getCode(address).catch(() => '0x'),
      this.provider.getNonce(address).catch(() => 0),
    ]);

    const isContract = code !== '0x';

    if (!dbAddress) {
      return {
        success: true,
        data: {
          address: address.toLowerCase(),
          balance: balance.toString(),
          nonce,
          isContract,
          transactionCount: 0,
        },
      };
    }

    return {
      success: true,
      data: {
        ...dbAddress,
        balance: balance.toString(),
        nonce,
      },
    };
  }

  @Get(':address/transactions')
  @ApiOperation({ summary: 'Get address transactions' })
  async getAddressTransactions(@Param('address') address: string, @Query() query: unknown) {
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

  @Get(':address/tokens')
  @ApiOperation({ summary: 'Get address token balances' })
  async getAddressTokens(@Param('address') address: string) {
    const transfers = await this.prisma.tokenTransfer.findMany({
      where: {
        OR: [
          { from: { equals: address, mode: 'insensitive' } },
          { to: { equals: address, mode: 'insensitive' } },
        ],
      },
      include: { token: true },
      distinct: ['tokenAddress'],
    });

    return {
      success: true,
      data: transfers.map((t) => ({
        token: t.token,
        tokenAddress: t.tokenAddress,
      })),
    };
  }
}

@Module({
  controllers: [AddressesController],
})
export class AddressesModule {}
