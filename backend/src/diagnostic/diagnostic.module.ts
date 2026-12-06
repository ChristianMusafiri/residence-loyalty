import { Module } from '@nestjs/common';
import { DiagnosticController } from './diagnostic.controller';
import { PrismaModule } from '../prisma/prisma.module';

@Module({ 
    imports: [PrismaModule],
    controllers: [DiagnosticController] })
export class DiagnosticModule {}