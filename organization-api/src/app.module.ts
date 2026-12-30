import { Module } from '@nestjs/common';
import { CoreModule } from './core/core.module.js';
import { DatabaseModule } from './database/database.module.js';
import { AuthModule } from './modules/auth/auth.module.js';
import { BillsModule } from './modules/bills/bills.module.js';
import { CategoriesModule } from './modules/categories/categories.module.js';
import { HealthModule } from './modules/health/health.module.js';
import { UsersModule } from './modules/users/users.module.js';
import { SummaryModule } from './modules/summary/summary.module.js';

@Module({
  imports: [
    CoreModule,
    DatabaseModule,
    AuthModule,
    UsersModule,
    BillsModule,
    CategoriesModule,
    HealthModule,
    SummaryModule,
  ],
})
export class AppModule {}
