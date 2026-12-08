import { cookies } from "next/headers";
import { isRole, SESSION_COOKIE, type Role } from "@/domain/constants";
import { AppError } from "@/domain/errors";
import { verifySessionToken } from "@/lib/auth/token";
import { userRepository } from "@/repositories/user.repository";

export type Actor = {
  id: string;
  email: string;
  name: string;
  role: Role;
};

/**
 * Loads the staff actor from the signed session subject.
 * The role stored in the token is ignored. The database row is the source of truth.
 */
export async function actorFromSessionToken(token: string | undefined): Promise<Actor> {
  if (!token) throw new AppError("UNAUTHENTICATED");
  const claims = await verifySessionToken(token);
  if (!claims) throw new AppError("UNAUTHENTICATED");
  const user = await userRepository.findById(claims.sub);
  if (!user || !isRole(user.role)) throw new AppError("UNAUTHENTICATED");
  return { id: user.id, email: user.email, name: user.name, role: user.role };
}

export async function authorizeStaff(): Promise<Actor> {
  const jar = await cookies();
  return actorFromSessionToken(jar.get(SESSION_COOKIE)?.value);
}

export async function authorizeOwner(): Promise<Actor> {
  const actor = await authorizeStaff();
  if (actor.role !== "OWNER") throw new AppError("FORBIDDEN");
  return actor;
}

export async function currentActor(): Promise<Actor | null> {
  try {
    return await authorizeStaff();
  } catch (error) {
    if (error instanceof AppError && error.code === "UNAUTHENTICATED") return null;
    throw error;
  }
}
