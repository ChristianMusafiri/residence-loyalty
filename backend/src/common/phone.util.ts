/** Normalise un numéro vers le format E.164 : "+243993299514" */
export function normalizePhone(input: string): string {
  const cleaned = input.replace(/[\s\-().]/g, '');
  if (cleaned.startsWith('+')) return cleaned;
  if (cleaned.startsWith('00')) return `+${cleaned.slice(2)}`;
  if (cleaned.startsWith('0')) return `+243${cleaned.slice(1)}`;
  if (cleaned.startsWith('243') && cleaned.length >= 12) return `+${cleaned}`;
  return `+243${cleaned}`;
}
