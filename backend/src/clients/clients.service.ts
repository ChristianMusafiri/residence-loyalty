import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { normalizePhone } from '../common/phone.util';
import { CreateClientDto } from './dto/create-client.dto';

@Injectable()
export class ClientsService {
  constructor(private readonly prisma: PrismaService) {}

  async findOrCreate(dto: CreateClientDto) {
    const phone = normalizePhone(dto.phone);
    return this.prisma.client.upsert({
      where: { phone },
      create: { phone, fullName: dto.fullName, email: dto.email },
      update: {
        ...(dto.fullName && { fullName: dto.fullName }),
        ...(dto.email && { email: dto.email }),
      },
    });
  }

  async findByPhone(phoneInput: string) {
    const phone = normalizePhone(phoneInput);
    const client = await this.prisma.client.findUnique({
      where: { phone },
      include: { preference: true, preferenceEvents: { take: 5, orderBy: { changedAt: 'desc' } } },
    });
    if (!client) throw new NotFoundException(`Client ${phone} introuvable`);
    return client;
  }

  async listAll() {
    return this.prisma.client.findMany({
      orderBy: { totalEarned: 'desc' },
      take: 50,
      include: { preference: true },
    });
  }
}