import { Module } from '@nestjs/common';
import { BillsModule } from '../bills/bills.module.js';
import { SummaryController } from './summary.controller.js';
import { SummaryService } from './summary.service.js';

@Module({
  imports: [BillsModule],
  controllers: [SummaryController],
  providers: [SummaryService],
})
export class SummaryModule {}
