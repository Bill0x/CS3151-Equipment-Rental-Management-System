export function normalizePhone(input: string): string {
  return input.trim().replace(/[\s()-]/g, "");
}

export function isValidPhone(phone: string): boolean {
  return /^\+?[0-9]{8,15}$/.test(phone);
}

export function cleanPersonName(input: string): string {
  return input.trim().replace(/\s+/g, " ");
}
