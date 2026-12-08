import { remainingBalance } from "@/lib/money";
import { equipmentRepository } from "@/repositories/equipment.repository";
import { customerRepository } from "@/repositories/customer.repository";
import { paymentRepository } from "@/repositories/payment.repository";
import { rentalRepository } from "@/repositories/rental.repository";

export class DashboardService {
  async getSummary(now = new Date()) {
    const [equipment, customers, rentals, payments, available] = await Promise.all([
      equipmentRepository.search({}),
      customerRepository.search(),
      rentalRepository.search({ scope: "all", now }),
      paymentRepository.list(),
      equipmentRepository.searchAvailable(),
    ]);

    const counts = { AVAILABLE: 0, RENTED: 0, MAINTENANCE: 0 };
    for (const item of equipment) {
      if (item.status === "AVAILABLE" || item.status === "RENTED" || item.status === "MAINTENANCE") {
        counts[item.status] += 1;
      }
    }

    let outstanding = 0;
    for (const rental of rentals) {
      const paid = rental.payments.reduce((sum, payment) => sum + payment.amount, 0);
      const balance = remainingBalance(rental.agreedCharge, paid);
      if (balance > 0) outstanding += balance;
    }
    const collected = payments.reduce((sum, payment) => sum + payment.amount, 0);
    const overdue = rentals.filter((rental) => rental.status === "ACTIVE" && rental.dueAt.getTime() < now.getTime());
    const active = rentals.filter((rental) => rental.status === "ACTIVE");

    return {
      equipmentTotal: equipment.length,
      available: counts.AVAILABLE,
      rented: counts.RENTED,
      maintenance: counts.MAINTENANCE,
      customers: customers.length,
      activeRentals: active.length,
      overdueCount: overdue.length,
      outstanding,
      collected,
      availableEquipment: available,
      overdue: overdue.slice(0, 5),
      recentRentals: rentals.slice(0, 6),
    };
  }
}

export const dashboardService = new DashboardService();
