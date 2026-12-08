import { remainingBalance } from "@/lib/money";
import { equipmentRepository } from "@/repositories/equipment.repository";
import { paymentRepository } from "@/repositories/payment.repository";
import { rentalRepository } from "@/repositories/rental.repository";

export class ReportService {
  async getReport(now = new Date()) {
    const [equipment, rentals, payments] = await Promise.all([
      equipmentRepository.search({}),
      rentalRepository.search({ scope: "all", now }),
      paymentRepository.list(),
    ]);

    const byStatus = { AVAILABLE: 0, RENTED: 0, MAINTENANCE: 0 };
    const byType = new Map<string, { type: string; total: number; rented: number }>();
    for (const item of equipment) {
      if (item.status === "AVAILABLE" || item.status === "RENTED" || item.status === "MAINTENANCE") {
        byStatus[item.status] += 1;
      }
      const row = byType.get(item.type) ?? { type: item.type, total: 0, rented: 0 };
      row.total += 1;
      if (item.status === "RENTED") row.rented += 1;
      byType.set(item.type, row);
    }

    let outstanding = 0;
    let agreed = 0;
    let active = 0;
    let returned = 0;
    let overdue = 0;
    for (const rental of rentals) {
      agreed += rental.agreedCharge;
      const paid = rental.payments.reduce((sum, payment) => sum + payment.amount, 0);
      outstanding += Math.max(0, remainingBalance(rental.agreedCharge, paid));
      if (rental.status === "ACTIVE") active += 1;
      if (rental.status === "RETURNED") returned += 1;
      if (rental.status === "ACTIVE" && rental.dueAt.getTime() < now.getTime()) overdue += 1;
    }

    const byMethod = new Map<string, { method: string; count: number; amount: number }>();
    let collected = 0;
    for (const payment of payments) {
      collected += payment.amount;
      const row = byMethod.get(payment.method) ?? { method: payment.method, count: 0, amount: 0 };
      row.count += 1;
      row.amount += payment.amount;
      byMethod.set(payment.method, row);
    }

    const utilization = equipment.length === 0 ? 0 : Math.round((byStatus.RENTED / equipment.length) * 100);

    return {
      equipmentTotal: equipment.length,
      byStatus,
      byType: [...byType.values()].sort((a, b) => a.type.localeCompare(b.type)),
      byMethod: [...byMethod.values()],
      agreed,
      collected,
      outstanding,
      active,
      returned,
      overdue,
      utilization,
    };
  }
}

export const reportService = new ReportService();
