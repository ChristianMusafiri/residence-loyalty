import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { normalizePhone } from '../common/phone.util';
import { tierFor, POINTS_PER_DOLLAR } from '../common/tier.util';
import { RecordPurchaseDto } from './dto/record-purchase.dto';
import { RedeemDto } from './dto/redeem.dto';

@Injectable()
export class TransactionsService {
  constructor(private readonly prisma: PrismaService) {}

  /** Enregistre un achat : crée le client si besoin, ajoute les points, met à jour le tier, log la visite. */
  async recordPurchase(dto: RecordPurchaseDto) {
    const phone = normalizePhone(dto.phone);
    const points = Math.floor(dto.amountSpent * POINTS_PER_DOLLAR);

    return this.prisma.$transaction(async (tx) => {
      // 1) Upsert client (créé s'il n'existe pas)
      const client = await tx.client.upsert({
        where: { phone },
        create: { phone },
        update: {},
      });

      // 2) Ligne dans le ledger (immuable)
      const transaction = await tx.pointTransaction.create({
        data: {
          clientId: client.id,
          outlet: dto.outlet as any,
          type: 'EARN',
          points,
          amountSpent: dto.amountSpent,
          reference: dto.reference,
          staffName: dto.staffName,
          note: dto.note,
        },
      });

      // 3) Incréments atomiques (jamais read-then-write)
      const updated = await tx.client.update({
        where: { id: client.id },
        data: {
          pointsBalance: { increment: points },
          totalEarned: { increment: points },
          lastVisitAt: new Date(),
        },
      });

      // 4) Recalcul du tier (ne redescend jamais : totalEarned ne diminue pas)
      const newTier = tierFor(updated.totalEarned);
      const finalClient =
        newTier !== updated.tier
          ? await tx.client.update({ where: { id: updated.id }, data: { tier: newTier as any } })
          : updated;

      // 5) Trace de visite pour la fréquence
      await tx.visit.create({
        data: { clientId: client.id, outlet: dto.outlet as any },
      });

      return {
        client: finalClient,
        transaction,
        pointsEarned: points,
        tierChanged: newTier !== updated.tier,
      };
    });
  }

  /** Échange des points contre une récompense. */
  async redeem(dto: RedeemDto) {
    const phone = normalizePhone(dto.phone);

    return this.prisma.$transaction(async (tx) => {
      const client = await tx.client.findUnique({ where: { phone } });
      if (!client) throw new NotFoundException(`Client ${phone} introuvable`);

      const reward = await tx.reward.findUnique({ where: { id: dto.rewardId } });
      if (!reward || !reward.active) throw new BadRequestException('Récompense invalide ou inactive');
      if (reward.stock !== null && reward.stock !== undefined && reward.stock <= 0) {
        throw new BadRequestException('Récompense en rupture de stock');
      }
      if (client.pointsBalance < reward.pointsCost) {
        throw new BadRequestException(
          `Solde insuffisant : ${client.pointsBalance} pts disponibles, ${reward.pointsCost} requis`,
        );
      }

      // Ligne négative dans le ledger (audit)
      const transaction = await tx.pointTransaction.create({
        data: {
          clientId: client.id,
          outlet: (reward.outlet ?? 'OTHER') as any,
          type: 'REDEEM',
          points: -reward.pointsCost,
          reference: reward.name,
          staffName: dto.staffName,
        },
      });

      const redemption = await tx.redemption.create({
        data: {
          clientId: client.id,
          rewardId: reward.id,
          pointsSpent: reward.pointsCost,
          staffName: dto.staffName,
        },
      });

      // ⚠️ pointsBalance baisse, totalEarned NE bouge PAS → le client garde son tier
      const updated = await tx.client.update({
        where: { id: client.id },
        data: { pointsBalance: { decrement: reward.pointsCost } },
      });

      if (reward.stock !== null && reward.stock !== undefined) {
        await tx.reward.update({
          where: { id: reward.id },
          data: { stock: { decrement: 1 } },
        });
      }

      return {
        client: updated,
        redemption,
        transaction,
        pointsSpent: reward.pointsCost,
        pointsBalance: updated.pointsBalance,
        tier: updated.tier, // inchangé
      };
    });
  }

  /** Historique complet des transactions d'un client. */
  async history(phoneInput: string) {
    const phone = normalizePhone(phoneInput);
    const client = await this.prisma.client.findUnique({ where: { phone } });
    if (!client) throw new NotFoundException(`Client ${phone} introuvable`);

    return this.prisma.pointTransaction.findMany({
      where: { clientId: client.id },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  /** Récapitulatif global pour le manager. */
  async summary() {
    const [count, earned, redeemed, byOutlet] = await Promise.all([
      this.prisma.pointTransaction.count(),
      this.prisma.pointTransaction.aggregate({ where: { type: 'EARN' }, _sum: { points: true } }),
      this.prisma.pointTransaction.aggregate({ where: { type: 'REDEEM' }, _sum: { points: true } }),
      this.prisma.pointTransaction.groupBy({
        by: ['outlet'],
        _sum: { points: true },
        _count: true,
      }),
    ]);

    return {
      totalTransactions: count,
      totalPointsEarned: earned._sum.points ?? 0,
      totalPointsRedeemed: Math.abs(redeemed._sum.points ?? 0),
      byOutlet,
    };
  }
}