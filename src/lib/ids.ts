export function formatSequence(prefix: string, value: number, width = 5): string {
  return `${prefix}-${String(value).padStart(width, "0")}`;
}

const ID_PATTERN = /^[A-Za-z0-9][A-Za-z0-9_-]{0,19}$/;

export function normalizeBusinessId(value: string): string {
  return value.trim().toUpperCase();
}

export function isValidBusinessId(value: string): boolean {
  return ID_PATTERN.test(value);
}
