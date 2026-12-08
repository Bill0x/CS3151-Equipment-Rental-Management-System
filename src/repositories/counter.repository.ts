import type { Db } from "@/data/prisma";
import { prisma } from "@/data/prisma";

export class CounterRepository {
  async nextValue(name: string, db: Db = prisma): Promise<number> {
    const row = await db.counter.upsert({
      where: { name },
      update: { value: { increment: 1 } },
      create: { name, value: 1 },
    });
    return row.value;
  }
}

export const counterRepository = new CounterRepository();
