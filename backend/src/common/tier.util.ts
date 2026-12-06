export type TierName = 'BRONZE' | 'ARGENT' | 'OR' | 'PLATINE';

/** Calcule le tier en fonction du cumul historique (totalEarned). Ne redescend jamais. */
export function tierFor(totalEarned: number): TierName {
  if (totalEarned >= 20000) return 'PLATINE';
  if (totalEarned >= 5000) return 'OR';
  if (totalEarned >= 1000) return 'ARGENT';
  return 'BRONZE';
}

/** Règle MVP : 1 point par dollar dépensé. */
export const POINTS_PER_DOLLAR = 1;