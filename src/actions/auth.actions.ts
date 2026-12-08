"use server";

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { SESSION_COOKIE } from "@/domain/constants";
import { fail } from "@/actions/helpers";
import { readString, safeNextPath } from "@/lib/form";
import { signSessionToken } from "@/lib/auth/token";
import { authService } from "@/services/auth.service";

export async function loginAction(_prev: unknown, formData: FormData) {
  const email = readString(formData, "email");
  const password = readString(formData, "password");
  const nextPath = safeNextPath(readString(formData, "next") || undefined);
  try {
    const user = await authService.login(email, password);
    const token = await signSessionToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
    });
    const jar = await cookies();
    jar.set(SESSION_COOKIE, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 12,
    });
  } catch (error) {
    return fail(error);
  }
  redirect(nextPath);
}

export async function logoutAction() {
  const jar = await cookies();
  jar.delete(SESSION_COOKIE);
  redirect("/login");
}
