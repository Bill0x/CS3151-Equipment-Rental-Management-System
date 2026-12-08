import type { Prisma } from "@prisma/client";
import type { Db } from "@/data/prisma";
import { prisma } from "@/data/prisma";

const paymentInclude = {
  rental: { include: { customer: true, equipment: true } },
  recordedBy: { select: { id: true, name: true, role: true } },
} satisfies Prisma.PaymentInclude;

export type PaymentWithRelations = Prisma.PaymentGetPayload<{ include: typeof paymentInclude }>;

export class PaymentRepository {
  findById(id: string, db: Db = prisma) {
    return db.payment.findUnique({ where: { id }, include: paymentInclude });
  }

  list(db: Db = prisma) {
    return db.payment.findMany({
      include: paymentInclude,
      orderBy: { paidAt: "desc" },
    });
  }

  async sumForRental(rentalId: string, db: Db = prisma): Promise<number> {
    const result = await db.payment.aggregate({
      where: { rentalId },
      _sum: { amount: true },
    });
    return result._sum.amount ?? 0;
  }

  create(data: Prisma.PaymentCreateInput, db: Db = prisma) {
    return db.payment.create({ data, include: paymentInclude });
  }
}

export const paymentRepository = new PaymentRepository();
