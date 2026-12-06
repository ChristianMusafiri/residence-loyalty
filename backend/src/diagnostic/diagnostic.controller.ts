import { Controller, Get } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('diagnostic')
export class DiagnosticController {
  constructor(private readonly prisma: PrismaService) {}

  @Get('prisma-api')
  async testApi() {
    const results: Record<string, any> = {};
    const prisma = this.prisma as any;
    try {
      results.clientCount = await prisma.client.count();
    } catch (e: any) {
      results.clientCountError = e.message;
    }
    try {
      results.tierCount = await prisma.client.groupBy({
        by: ['tier'],
        _count: true,
      });
    } catch (e: any) {
      results.tierCountError = e.message;
    }
    return results;
  }
}