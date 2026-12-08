import type { Db } from "@/data/prisma";
import { prisma } from "@/data/prisma";

export class UserRepository {
  findById(id: string, db: Db = prisma) {
    return db.user.findUnique({ where: { id } });
  }

  findByEmail(email: string, db: Db = prisma) {
    return db.user.findUnique({ where: { email } });
  }
}

export const userRepository = new UserRepository();
