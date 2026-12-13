"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import {
  AlertTriangle,
  Banknote,
  BarChart3,
  ClipboardList,
  Inbox,
  LayoutDashboard,
  LogOut,
  Menu,
  Package,
  Settings,
  Users,
  Wrench,
  X,
} from "lucide-react";
import { logoutAction } from "@/actions/auth.actions";
import { LanguageSwitch } from "@/components/language-switch";
import { roleLabel } from "@/components/status-badge";
import { cn } from "@/lib/cn";
import type { Dictionary, Locale } from "@/lib/i18n/dictionary";

const items = [
  { href: "/dashboard", key: "dashboard", icon: LayoutDashboard },
  { href: "/equipment", key: "equipment", icon: Package },
  { href: "/customers", key: "customers", icon: Users },
  { href: "/rentals", key: "rentals", icon: ClipboardList },
  { href: "/overdue", key: "overdue", icon: AlertTriangle },
  { href: "/payments", key: "payments", icon: Banknote },
  { href: "/maintenance", key: "maintenance", icon: Wrench },
  { href: "/requests", key: "requests", icon: Inbox },
  { href: "/reports", key: "reports", icon: BarChart3 },
  { href: "/settings", key: "settings", icon: Settings },
] as const;

function active(href: string, pathname: string) {
  if (href === "/rentals") {
    return pathname === "/rentals" || pathname.startsWith("/rentals/");
  }
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({
  user,
  dict,
  locale,
  children,
}: {
  user: { name: string; role: string; email: string };
  dict: Dictionary;
  locale: Locale;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const nav = (
    <nav className="flex flex-1 flex-col gap-0.5 px-3 py-3">
      {items.map((item) => {
        const Icon = item.icon;
        const on = active(item.href, pathname);
        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={() => setOpen(false)}
            className={cn(
              "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium",
              on ? "bg-blue-50 text-blue-800" : "text-slate-600 hover:bg-slate-50 hover:text-slate-900",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" aria-hidden />
            {dict.nav[item.key]}
          </Link>
        );
      })}
    </nav>
  );

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 print:bg-white">
      {open ? (
        <button
          type="button"
          className="no-print fixed inset-0 z-30 bg-slate-900/30 lg:hidden"
          aria-label={dict.actions.cancel}
          onClick={() => setOpen(false)}
        />
      ) : null}
      <aside
        className={cn(
          "no-print fixed inset-y-0 start-0 z-40 flex w-64 flex-col border-e border-slate-200 bg-white transition-transform lg:translate-x-0",
          open ? "max-lg:translate-x-0" : "max-lg:ltr:-translate-x-full max-lg:rtl:translate-x-full",
        )}
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-4">
          <Link href="/dashboard" className="flex items-center gap-2" onClick={() => setOpen(false)}>
            <span className="flex h-8 w-8 items-center justify-center bg-blue-700 text-sm font-semibold text-white">
              ER
            </span>
            <span>
              <span className="block text-sm font-semibold text-slate-900">{dict.appName}</span>
              <span className="block text-xs text-slate-500">CS 3151</span>
            </span>
          </Link>
          <button type="button" className="lg:hidden" onClick={() => setOpen(false)} aria-label={dict.actions.cancel}>
            <X className="h-5 w-5" />
          </button>
        </div>
        {nav}
        <div className="border-t border-slate-200 p-3">
          <p className="px-2 text-sm font-medium text-slate-900">{user.name}</p>
          <p className="px-2 text-xs text-slate-500">
            {roleLabel(user.role, dict)} · {user.email}
          </p>
          <form action={logoutAction} className="mt-2">
            <button
              type="submit"
              className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-sm text-slate-600 hover:bg-slate-50"
            >
              <LogOut className="h-4 w-4" aria-hidden />
              {dict.actions.logout}
            </button>
          </form>
        </div>
      </aside>
      <div className="print:ps-0 lg:ps-64">
        <header className="no-print sticky top-0 z-20 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4">
          <button type="button" className="lg:hidden" onClick={() => setOpen(true)} aria-label={dict.nav.dashboard}>
            <Menu className="h-5 w-5" />
          </button>
          <p className="hidden text-sm text-slate-500 sm:block">{dict.university}</p>
          <LanguageSwitch locale={locale} />
        </header>
        <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6">{children}</main>
      </div>
    </div>
  );
}
