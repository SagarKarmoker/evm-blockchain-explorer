import { Module, Controller, Get, Query, Inject } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { PrismaClient } from '@repo/database';
import { searchSchema } from '@repo/api-client';

@ApiTags('search')
@Controller({ path: 'search', version: '1' })
class SearchController {
  constructor(
    @Inject('PRISMA_CLIENT') private prisma: PrismaClient,
  ) {}

  @Get()
  @ApiOperation({ summary: 'Search across blocks, transactions, addresses' })
  async search(@Query() query: unknown) {
    const { q } = searchSchema.parse(query);
    const searchTerm = q.toLowerCase().trim();
    
    const results = [];

    // Search for block by number
    if (/^\d+$/.test(searchTerm)) {
      const block = await this.prisma.block.findUnique({
        where: { number: parseInt(searchTerm) },
      });
      if (block) {
        results.push({
          type: 'block',
          value: block.number.toString(),
          title: `Block #${block.number}`,
          description: `Hash: ${block.hash}`,
        });
      }
    }

    // Search for transaction by hash
    if (/^0x[a-f0-9]{64}$/i.test(searchTerm)) {
      const [tx, block] = await Promise.all([
        this.prisma.transaction.findUnique({ where: { hash: searchTerm } }),
        this.prisma.block.findUnique({ where: { hash: searchTerm } }),
      ]);
      
      if (tx) {
        results.push({
          type: 'transaction',
          value: tx.hash,
          title: `Transaction`,
          description: `From: ${tx.from} → To: ${tx.to}`,
        });
      }
      
      if (block) {
        results.push({
          type: 'block',
          value: block.number.toString(),
          title: `Block #${block.number}`,
          description: `Hash: ${block.hash}`,
        });
      }
    }

    // Search for address/contract/token
    if (/^0x[a-f0-9]{40}$/i.test(searchTerm)) {
      const [address, contract, token] = await Promise.all([
        this.prisma.address.findUnique({ where: { address: searchTerm } }),
        this.prisma.contract.findUnique({ where: { address: searchTerm } }),
        this.prisma.token.findUnique({ where: { address: searchTerm } }),
      ]);

      if (address) {
        results.push({
          type: 'address',
          value: address.address,
          title: 'Address',
          description: `Balance: ${address.balance}`,
        });
      }

      if (contract) {
        results.push({
          type: 'address',
          value: contract.address,
          title: contract.verified ? `Contract: ${contract.contractName}` : 'Contract',
          description: contract.verified ? 'Verified' : 'Unverified',
        });
      }

      if (token) {
        results.push({
          type: 'token',
          value: token.address,
          title: `Token: ${token.name} (${token.symbol})`,
          description: `Type: ${token.type}`,
        });
      }

      // If no results found, suggest it might be an address
      if (!address && !contract && !token) {
        results.push({
          type: 'address',
          value: searchTerm,
          title: 'Address',
          description: 'No activity found yet',
        });
      }
    }

    return {
      success: true,
      data: results,
      query: searchTerm,
    };
  }
}

@Module({
  controllers: [SearchController],
})
export class SearchModule {}
