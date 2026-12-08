import { prisma, type Db } from "@/data/prisma";

/**
 * Runs work inside a SQLite transaction.
 * The TX_LOCK upsert is the first write, so a second transaction blocks until
 * this one commits and then reads the committed rows. Interactive Prisma
 * transactions roll back the whole callback if it throws.
 */
export async function withTransaction<T>(fn: (tx: Db) => Promise<T>): Promise<T> {
  return prisma.$transaction(
    async (tx) => {
      await tx.counter.upsert({
        where: { name: "TX_LOCK" },
        update: { value: { increment: 1 } },
        create: { name: "TX_LOCK", value: 1 },
      });
      return fn(tx);
    },
    { timeout: 15_000 },
  );
}
