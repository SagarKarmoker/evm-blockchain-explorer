import { Module, Controller, Get, Post, Param, Body, Query, Inject } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaClient } from '@repo/database';
import { paginationSchema, contractVerificationSchema } from '@repo/api-client';

@ApiTags('contracts')
@Controller({ path: 'contracts', version: '1' })
class ContractsController {
  constructor(
    @Inject('PRISMA_CLIENT') private prisma: PrismaClient,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Get contracts list' })
  async getContracts(@Query() query: unknown) {
    const { page, limit } = paginationSchema.parse(query);
    
    const [contracts, total] = await Promise.all([
      this.prisma.contract.findMany({
        take: limit,
        skip: (page - 1) * limit,
        orderBy: { creationTimestamp: 'desc' },
      }),
      this.prisma.contract.count(),
    ]);

    return {
      success: true,
      data: contracts,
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
  @ApiOperation({ summary: 'Get contract by address' })
  async getContract(@Param('address') address: string) {
    const contract = await this.prisma.contract.findUnique({
      where: { address: address.toLowerCase() },
    });

    if (!contract) {
      return { success: false, error: { code: 'NOT_FOUND', message: 'Contract not found' } };
    }

    return { success: true, data: contract };
  }

  @Post('verify')
  @ApiOperation({ summary: 'Verify contract source code' })
  async verifyContract(@Body() body: unknown) {
    const params = contractVerificationSchema.parse(body);
    
    const contract = await this.prisma.contract.update({
      where: { address: params.address.toLowerCase() },
      data: {
        verified: true,
        verifiedAt: new Date(),
        sourceCode: params.sourceCode,
        contractName: params.contractName,
        compilerVersion: params.compilerVersion,
        optimizationEnabled: params.optimizationEnabled,
        runs: params.runs,
        abi: params.abi,
      },
    });

    return { success: true, data: contract };
  }
}

@Module({
  controllers: [ContractsController],
})
export class ContractsModule {}
