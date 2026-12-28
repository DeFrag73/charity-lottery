/** Зводить український номер до вигляду +380XXXXXXXXX. Повертає null, якщо номер неправильний. */
export function normalizePhone(value: string): string | null {
  const match = /^(?:\+?38)?(0\d{9})$/.exec(value.replace(/[\s()-]/g, ''));
  return match ? `+38${match[1]}` : null;
}
