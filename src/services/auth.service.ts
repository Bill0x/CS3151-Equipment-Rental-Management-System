import bcrypt from "bcryptjs";
import { AppError } from "@/domain/errors";
import { userRepository } from "@/repositories/user.repository";

export type AuthenticatedUser = {
  id: string;
  email: string;
  name: string;
  role: string;
};

export class AuthService {
  async login(email: string, password: string): Promise<AuthenticatedUser> {
    const user = await userRepository.findByEmail(email.trim().toLowerCase());
    if (!user) throw new AppError("INVALID_CREDENTIALS");
    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) throw new AppError("INVALID_CREDENTIALS");
    return { id: user.id, email: user.email, name: user.name, role: user.role };
  }
}

export const authService = new AuthService();
