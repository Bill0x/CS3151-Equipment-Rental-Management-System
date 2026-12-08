import { isPaymentMethod, TEXT_MAX } from "@/domain/constants";
import { AppError } from "@/domain/errors";
import { withTransaction } from "@/data/transaction";
import { formatSequence } from "@/lib/ids";
import { parseSarToHalalas, remainingBalance } from "@/lib/money";
import { counterRepository } from "@/repositories/counter.repository";
import { paymentRepository } from "@/repositories/payment.repository";
import { rentalRepository } from "@/repositories/rental.repository";
import type { Actor } from "@/services/authorization.service";

export type RecordPaymentInput = {
  rentalId: string;
  amountSar: string;
  method: string;
  reference?: string;
};

export class PaymentService {
  list() {
    return paymentRepository.list();
  }

  async getReceipt(id: string) {
    const payment = await paymentRepository.findById(id);
    if (!payment) throw new AppError("PAYMENT_NOT_FOUND");
    return payment;
  }

  /**
   * Records a payment against the balance stored in the database.
   * Amount and method from the client are validated. Any client-supplied balance is ignored.
   */
  async record(actor: Actor, input: RecordPaymentInput) {
    const rentalId = input.rentalId?.trim() ?? "";
    if (!rentalId) throw new AppError("RENTAL_NOT_FOUND");
    const amount = parseSarToHalalas(input.amountSar ?? "");
    if (amount === null || amount <= 0) throw new AppError("INVALID_PAYMENT_AMOUNT", "amountSar");
    const method = input.method?.trim().toUpperCase() ?? "";
    if (!isPaymentMethod(method)) throw new AppError("INVALID_PAYMENT_METHOD", "method");
    const reference = input.reference?.trim() || null;
    if (reference && reference.length > TEXT_MAX) throw new AppError("VALIDATION", "reference");

    return withTransaction(async (tx) => {
      const rental = await rentalRepository.findById(rentalId, tx);
      if (!rental) throw new AppError("RENTAL_NOT_FOUND");
      const paid = await paymentRepository.sumForRental(rentalId, tx);
      const outstanding = remainingBalance(rental.agreedCharge, paid);
      if (amount > outstanding) throw new AppError("PAYMENT_EXCEEDS_BALANCE", "amountSar");
      const sequence = await counterRepository.nextValue("PAY", tx);
      const balanceAfter = outstanding - amount;
      return paymentRepository.create(
        {
          id: formatSequence("PAY", sequence),
          amount,
          method,
          balanceAfter,
          reference,
          rental: { connect: { id: rentalId } },
          recordedBy: { connect: { id: actor.id } },
        },
        tx,
      );
    });
  }
}

export const paymentService = new PaymentService();
