import { Process, Processor } from '@nestjs/bull';
import { Job } from 'bull';
import { IndexerService } from './indexer.service';

@Processor('blocks')
export class BlockProcessor {
  constructor(private indexerService: IndexerService) {}

  @Process('process-block')
  async handleProcessBlock(job: Job<{ blockNumber: number }>) {
    const { blockNumber } = job.data;
    console.log(`📥 Processing block #${blockNumber} (job ${job.id})`);
    
    await this.indexerService.indexBlock(blockNumber);
    
    return { success: true, blockNumber };
  }
}
