import { Module } from "@nestjs/common";
import { ConfigModule } from "@nestjs/config";
import { ThrottlerModule } from "@nestjs/throttler";
import * as path from "path";
import { DatabaseModule } from "./database/database.module";
import { BlockchainModule } from "./blockchain/blockchain.module";
import { BlocksModule } from "./blocks/blocks.module";
import { TransactionsModule } from "./transactions/transactions.module";
import { AddressesModule } from "./addresses/addresses.module";
import { ContractsModule } from "./contracts/contracts.module";
import { TokensModule } from "./tokens/tokens.module";
import { SearchModule } from "./search/search.module";
import { StatsModule } from "./stats/stats.module";
import { AdminIndexerModule } from "./admin/admin-indexer.module";

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: [path.resolve(__dirname, "../../.env"), ".env", "../.env"],
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    DatabaseModule,
    BlockchainModule,
    BlocksModule,
    TransactionsModule,
    AddressesModule,
    ContractsModule,
    TokensModule,
    SearchModule,
    StatsModule,
    AdminIndexerModule,
  ],
})
export class AppModule {}
