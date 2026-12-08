export const ROLES = ["OWNER", "CLERK"] as const;
export type Role = (typeof ROLES)[number];

export const EQUIPMENT_STATUSES = ["AVAILABLE", "RENTED", "MAINTENANCE"] as const;
export type EquipmentStatus = (typeof EQUIPMENT_STATUSES)[number];

export const INITIAL_EQUIPMENT_STATUSES = ["AVAILABLE", "MAINTENANCE"] as const;
export type InitialEquipmentStatus = (typeof INITIAL_EQUIPMENT_STATUSES)[number];

export const EQUIPMENT_TYPES = [
  "GENERATOR",
  "EXCAVATOR",
  "COMPRESSOR",
  "FORKLIFT",
  "LIFT",
  "WELDER",
  "LIGHT_TOWER",
  "COMPACTOR",
  "CONCRETE_MIXER",
  "CRANE",
  "WATER_PUMP",
  "SCAFFOLDING",
] as const;
export type EquipmentType = (typeof EQUIPMENT_TYPES)[number];

export const RENTAL_STATUSES = ["ACTIVE", "RETURNED"] as const;
export type RentalStatus = (typeof RENTAL_STATUSES)[number];

export const RETURN_CONDITIONS = ["GOOD", "NEEDS_MAINTENANCE"] as const;
export type ReturnCondition = (typeof RETURN_CONDITIONS)[number];

export const PAYMENT_METHODS = ["CASH", "BANK_TRANSFER", "CARD_TERMINAL"] as const;
export type PaymentMethod = (typeof PAYMENT_METHODS)[number];

export const REQUEST_STATUSES = ["NEW", "CONTACTED", "CLOSED"] as const;
export type RequestStatus = (typeof REQUEST_STATUSES)[number];

export const MAINTENANCE_SOURCES = ["MANUAL", "RETURN", "INITIAL"] as const;
export type MaintenanceSource = (typeof MAINTENANCE_SOURCES)[number];

export const STAFF_PREFIXES = [
  "/dashboard",
  "/equipment",
  "/customers",
  "/rentals",
  "/overdue",
  "/payments",
  "/maintenance",
  "/requests",
  "/reports",
  "/settings",
] as const;

export const SESSION_COOKIE = "eq_session";
export const LOCALE_COOKIE = "locale";
export const TIMEZONE = "Asia/Riyadh";

export const ID_MAX = 20;
export const NAME_MAX = 120;
export const PHONE_MAX = 20;
export const EMAIL_MAX = 120;
export const TEXT_MAX = 500;
export const CHARGE_MAX_HALALAS = 1_000_000_000;

export function isRole(value: string): value is Role {
  return (ROLES as readonly string[]).includes(value);
}

export function isEquipmentType(value: string): value is EquipmentType {
  return (EQUIPMENT_TYPES as readonly string[]).includes(value);
}

export function isInitialStatus(value: string): value is InitialEquipmentStatus {
  return (INITIAL_EQUIPMENT_STATUSES as readonly string[]).includes(value);
}

export function isReturnCondition(value: string): value is ReturnCondition {
  return (RETURN_CONDITIONS as readonly string[]).includes(value);
}

export function isPaymentMethod(value: string): value is PaymentMethod {
  return (PAYMENT_METHODS as readonly string[]).includes(value);
}

export function isRequestStatus(value: string): value is RequestStatus {
  return (REQUEST_STATUSES as readonly string[]).includes(value);
}
