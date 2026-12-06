import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { normalizePhone } from '../common/phone.util';
import { UpsertPreferencesDto } from './dto/upsert-preferences.dto';

@Injectable()
export class PreferencesService {
  constructor(private readonly prisma: PrismaService) {}

  private async resolveClient(phoneInput: string) {
    const phone = normalizePhone(phoneInput);
    const client = await this.prisma.client.findUnique({ where: { phone } });
    if (!client) throw new NotFoundException(`Client ${phone} introuvable`);
    return client;
  }

  async upsert(phoneInput: string, dto: UpsertPreferencesDto) {
    const client = await this.resolveClient(phoneInput);
    const staffName = dto.updatedBy || 'system';

    // Préparer les dates + données
    const data: any = { ...dto };
    delete data.updatedBy;
    if (data.birthday) data.birthday = new Date(data.birthday);
    if (data.anniversary) data.anniversary = new Date(data.anniversary);

    // Audit : logger chaque champ modifié
    const existing = await this.prisma.clientPreference.findUnique({
      where: { clientId: client.id },
    });
    if (existing) {
      for (const [field, newVal] of Object.entries(data)) {
        const oldVal = (existing as any)[field];
        if (JSON.stringify(oldVal) !== JSON.stringify(newVal)) {
          await this.prisma.preferenceEvent.create({
            data: {
              clientId: client.id,
              field,
              oldValue: JSON.stringify(oldVal),
              newValue: JSON.stringify(newVal),
              changedBy: staffName,
            },
          });
        }
      }
    }

    return this.prisma.clientPreference.upsert({
      where: { clientId: client.id },
      create: { clientId: client.id, ...data, updatedBy: staffName },
      update: { ...data, updatedBy: staffName },
    });
  }

  async find(phoneInput: string) {
    const client = await this.resolveClient(phoneInput);
    return this.prisma.clientPreference.findUnique({
      where: { clientId: client.id },
      include: { client: { select: { phone: true, fullName: true, tier: true } } },
    });
  }

  async history(phoneInput: string) {
    const client = await this.resolveClient(phoneInput);
    return this.prisma.preferenceEvent.findMany({
      where: { clientId: client.id },
      orderBy: { changedAt: 'desc' },
      take: 50,
    });
  }

  /** 🎯 Vue "Chef" : ce que le cuisinier doit préparer */
  async chefView() {
    const prefs = await this.prisma.clientPreference.findMany({
      include: { client: { select: { phone: true, fullName: true, tier: true } } },
    });

    const dishCount: Record<string, number> = {};
    const drinkCount: Record<string, number> = {};
    const allergies: { name: string; allergies: string }[] = [];

    for (const p of prefs) {
      for (const d of p.favoriteDishes) dishCount[d] = (dishCount[d] || 0) + 1;
      for (const d of p.favoriteDrinks) drinkCount[d] = (drinkCount[d] || 0) + 1;
      if (p.allergies) allergies.push({ name: p.client.fullName || p.client.phone, allergies: p.allergies });
    }

    return {
      totalClientsWithPreferences: prefs.length,
      topDishes: Object.entries(dishCount).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([name, count]) => ({ name, count })),
      topDrinks: Object.entries(drinkCount).sort((a, b) => b[1] - a[1]).slice(0, 10).map(([name, count]) => ({ name, count })),
      allergiesToWatch: allergies,
      clients: prefs.map((p) => ({
        name: p.client.fullName || p.client.phone,
        tier: p.client.tier,
        dishes: p.favoriteDishes,
        drinks: p.favoriteDrinks,
        allergies: p.allergies,
        preferredTime: p.preferredTime,
        partySize: p.typicalPartySize,
      })),
    };
  }
}