import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateRewardDto } from './dto/create-reward.dto';

@Injectable()
export class RewardsService {
  constructor(private readonly prisma: PrismaService) {}

  create(dto: CreateRewardDto) {
    return this.prisma.reward.create({
      data: {
        name: dto.name,
        description: dto.description,
        pointsCost: dto.pointsCost,
        outlet: dto.outlet as any,   // cast : string → enum Outlet
        active: dto.active ?? true,
        stock: dto.stock,
      },
    });
  }

  findAll(activeOnly = false) {
    return this.prisma.reward.findMany({
      where: activeOnly ? { active: true } : {},
      orderBy: { pointsCost: 'asc' },
    });
  }

  async findOne(id: string) {
    const r = await this.prisma.reward.findUnique({ where: { id } });
    if (!r) throw new NotFoundException(`Récompense ${id} introuvable`);
    return r;
  }

  async deactivate(id: string) {
    await this.findOne(id);
    return this.prisma.reward.update({ where: { id }, data: { active: false } });
  }
}