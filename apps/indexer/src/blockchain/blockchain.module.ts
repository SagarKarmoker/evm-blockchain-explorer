import { Global, Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { EVMProvider } from '@repo/evm-provider';
import { ChainId } from '@repo/types';

@Global()
@Module({
  providers: [
    {
      provide: 'EVM_PROVIDER',
      useFactory: (config: ConfigService) => {
        const rpcUrl = config.get<string>('RPC_URL');
        const chainId = config.get<number>('CHAIN_ID', 1);
        
        if (!rpcUrl) {
          throw new Error('RPC_URL environment variable is required');
        }

        return EVMProvider.create({
          rpcUrl,
          chainId: chainId as ChainId,
        });
      },
      inject: [ConfigService],
    },
  ],
  exports: ['EVM_PROVIDER'],
})
export class BlockchainModule {}
