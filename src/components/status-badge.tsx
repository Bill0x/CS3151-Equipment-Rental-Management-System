import type { Dictionary } from "@/lib/i18n/dictionary";
import { Badge } from "@/components/ui";

export function typeLabel(type: string, dict: Dictionary): string {
  const types: Record<string, string> = dict.types;
  return types[type] ?? type;
}

export function methodLabel(method: string, dict: Dictionary): string {
  if (method === "CASH") return dict.payments.methodCash;
  if (method === "BANK_TRANSFER") return dict.payments.methodTransfer;
  if (method === "CARD_TERMINAL") return dict.payments.methodCard;
  return method;
}

export function roleLabel(role: string, dict: Dictionary): string {
  if (role === "OWNER") return dict.common.owner;
  if (role === "CLERK") return dict.common.clerk;
  return role;
}

export function StatusBadge({
  status,
  overdue = false,
  dict,
}: {
  status: string;
  overdue?: boolean;
  dict: Dictionary;
}) {
  if (overdue && status === "ACTIVE") {
    return <Badge tone="red">{dict.status.overdue}</Badge>;
  }
  const map: Record<string, { tone: "slate" | "green" | "blue" | "amber" | "red"; label: string }> = {
    AVAILABLE: { tone: "green", label: dict.status.available },
    RENTED: { tone: "blue", label: dict.status.rented },
    MAINTENANCE: { tone: "amber", label: dict.status.maintenance },
    ACTIVE: { tone: "blue", label: dict.status.active },
    RETURNED: { tone: "slate", label: dict.status.returned },
    GOOD: { tone: "green", label: dict.status.good },
    NEEDS_MAINTENANCE: { tone: "amber", label: dict.status.needsMaintenance },
    NEW: { tone: "blue", label: dict.status.new },
    CONTACTED: { tone: "amber", label: dict.status.contacted },
    CLOSED: { tone: "slate", label: dict.status.closed },
  };
  const item = map[status] ?? { tone: "slate" as const, label: status };
  return <Badge tone={item.tone}>{item.label}</Badge>;
}

export function balanceTone(outstanding: number, agreed: number): "paid" | "partial" | "unpaid" {
  if (outstanding <= 0) return "paid";
  if (outstanding < agreed) return "partial";
  return "unpaid";
}
