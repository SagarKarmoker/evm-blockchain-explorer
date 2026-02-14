import { Module, Controller, Get, Param, Query, Inject } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { PrismaClient } from '@repo/database';
import { paginationSchema } from '@repo/api-client';

@ApiTags('blocks')
@Controller({ path: 'blocks', version: '1' })
class BlocksController {
  constructor(
    @Inject('PRISMA_CLIENT') private prisma: PrismaClient,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get blocks list' })
  @ApiResponse({ status: 200, description: 'List of blocks' })
  async getBlocks(@Query() query: unknown) {
    const { page, limit } = paginationSchema.parse(query);
    
    const [blocks, total] = await Promise.all([
      this.prisma.block.findMany({
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { number: 'desc' },
      }),
      this.prisma.block.count(),
    ]);

    return {
      success: true,
      data: blocks,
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

  @Get('latest')
  @ApiOperation({ summary: 'Get latest block' })
  async getLatestBlock() {
    const block = await this.prisma.block.findFirst({
      orderBy: { number: 'desc' },
      include: { transactions: { take: 10 } },
    });

    return { success: true, data: block };
  }

  @Get(':number')
  @ApiOperation({ summary: 'Get block by number' })
  async getBlock(@Param('number') number: string) {
    const block = await this.prisma.block.findUnique({
      where: { number: parseInt(number) },
      include: { transactions: true },
    });

    if (!block) {
      return { success: false, error: { code: 'NOT_FOUND', message: 'Block not found' } };
    }

    return { success: true, data: block };
  }
}

@Module({
  controllers: [BlocksController],
})
export class BlocksModule {}
