export function formatPKR(amount: number): string {
  return `PKR ${Math.round(amount).toLocaleString('en-PK')}`;
}

export function isValidEmail(value: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim());
}

export function isValidPakistanPhone(value: string): boolean {
  const digits = value.replace(/[\s\-()]/g, '');
  return /^(\+92|92|0)?3\d{9}$/.test(digits) || /^(\+92|92|0)?[2-9]\d{8,10}$/.test(digits);
}

export function sanitizeWhatsappNumber(raw: string): string {
  return raw.replace(/\D/g, '');
}

export function buildWhatsAppUrl(rawNumber: string, message: string): string {
  const cleaned = sanitizeWhatsappNumber(rawNumber);
  const encoded = encodeURIComponent(message);
  return cleaned ? `https://wa.me/${cleaned}?text=${encoded}` : `https://wa.me/?text=${encoded}`;
}

export function generateDraftReference(): string {
  const now = new Date();
  const y = now.getFullYear().toString().slice(-2);
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `FF-DRAFT-${y}${m}${d}-${rand}`;
}
