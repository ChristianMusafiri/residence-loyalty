import { Body, Controller, Get, Param, Post, UseGuards } from '@nestjs/common';
import { TransactionsService } from './transactions.service';
import { RecordPurchaseDto } from './dto/record-purchase.dto';
import { RedeemDto } from './dto/redeem.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard'; //  IMPORT

@Controller()
export class TransactionsController {
  constructor(private readonly txs: TransactionsService) {}

  @UseGuards(JwtAuthGuard)
  @Post('transactions')
  record(@Body() dto: RecordPurchaseDto) {
    return this.txs.recordPurchase(dto);
  }

  @UseGuards(JwtAuthGuard)
  @Post('transactions/redeem')
  redeem(@Body() dto: RedeemDto) {
    return this.txs.redeem(dto);
  }

  @Get('transactions/summary')
  summary() {
    return this.txs.summary();
  }

  @Get('clients/:phone/transactions')
  history(@Param('phone') phone: string) {
    return this.txs.history(phone);
  }
}