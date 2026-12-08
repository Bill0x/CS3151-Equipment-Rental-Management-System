import type { Prisma } from "@prisma/client";
import type { Db } from "@/data/prisma";
import { prisma } from "@/data/prisma";

export class CustomerRepository {
  findById(id: string, db: Db = prisma) {
    return db.customer.findUnique({ where: { id } });
  }

  async search(query?: string, db: Db = prisma) {
    const items = await db.customer.findMany({ orderBy: { name: "asc" } });
    const needle = query?.trim().toLowerCase();
    if (!needle) return items;
    return items.filter((customer) =>
      [customer.id, customer.name, customer.phone, customer.company ?? "", customer.city ?? ""].some(
        (value) => value.toLowerCase().includes(needle),
      ),
    );
  }

  create(data: Prisma.CustomerCreateInput, db: Db = prisma) {
    return db.customer.create({ data });
  }

  update(id: string, data: Prisma.CustomerUpdateInput, db: Db = prisma) {
    return db.customer.update({ where: { id }, data });
  }
}

export const customerRepository = new CustomerRepository();
