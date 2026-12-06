import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaModule } from './prisma/prisma.module';
import { DiagnosticModule } from './diagnostic/diagnostic.module';
import { ClientsModule } from './clients/clients.module';
import { PreferencesModule } from './preferences/preferences.module';

import { RewardsModule } from './rewards/rewards.module';
import { TransactionsModule } from './transactions/transactions.module';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [PrismaModule, DiagnosticModule, ClientsModule, PreferencesModule,
    RewardsModule,
    TransactionsModule,
    AuthModule
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}