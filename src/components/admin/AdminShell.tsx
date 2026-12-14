"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  CakeSlice,
  ClipboardList,
  Cookie,
  ExternalLink,
  Loader2,
  LogOut,
  Settings,
} from "lucide-react";

const NAV_ITEMS = [
  { href: "/admin", label: "Pedidos y Agenda", shortLabel: "Pedidos", icon: ClipboardList },
  { href: "/admin/catalogo", label: "Catálogo", shortLabel: "Catálogo", icon: Cookie },
  { href: "/admin/pasteles", label: "Constructor de Pasteles", shortLabel: "Pasteles", icon: CakeSlice },
  { href: "/admin/configuracion", label: "Configuración", shortLabel: "Ajustes", icon: Settings },
];

export function AdminShell({
  title,
  subtitle,
  actions,
  children,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [checking, setChecking] = useState(true);
  const [adminName, setAdminName] = useState("Debbie");

  useEffect(() => {
    fetch("/api/admin/auth/me")
      .then(async (res) => {
        if (!res.ok) {
          router.replace("/admin/login");
          return;
        }
        const data = (await res.json()) as { user?: { name: string } };
        if (data.user?.name) setAdminName(data.user.name);
        setChecking(false);
      })
      .catch(() => {
        router.replace("/admin/login");
      });
  }, [router]);

  const handleLogout = async () => {
    await fetch("/api/admin/auth/logout", { method: "POST" });
    router.replace("/admin/login");
  };

  if (checking) {
    return (
      <div className="min-h-screen bg-brand-cream flex items-center justify-center">
        <div className="flex items-center gap-2.5 text-brand-plum font-semibold">
          <Loader2 className="w-5 h-5 animate-spin text-brand-purple" />
          <span>Verificando sesión de Debbie&apos;s Bakery...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-brand-cream flex flex-col lg:flex-row">
      <aside className="w-full lg:w-64 bg-brand-plum text-white shrink-0 flex flex-col justify-between">
        <div>
          <div className="p-4 sm:p-5 border-b border-white/10 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/images/logo.jpeg"
                alt="Logo Debbie's Bakery"
                className="w-10 h-10 rounded-full object-cover border-2 border-brand-gold shrink-0"
              />
              <div className="min-w-0">
                <p className="font-display text-lg font-bold truncate">
                  Debbie&apos;s Bakery
                </p>
                <p className="text-xs text-brand-lilac-soft truncate">
                  Hola, {adminName}
                </p>
              </div>
            </div>

            <div className="flex lg:hidden items-center gap-2">
              <Link
                href="/"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] px-3 rounded-xl text-xs font-semibold text-brand-lilac-soft hover:bg-white/10 inline-flex items-center gap-1.5"
              >
                <ExternalLink aria-hidden="true" className="w-4 h-4" />
                Tienda
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="min-h-[44px] px-3 rounded-xl text-xs font-semibold text-rose-200 hover:bg-rose-500/20 inline-flex items-center gap-1.5"
              >
                <LogOut aria-hidden="true" className="w-4 h-4" />
                Salir
              </button>
            </div>
          </div>

          <nav
            aria-label="Navegación de administración"
            className="p-3 flex flex-wrap lg:flex-col gap-2"
          >
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={`min-h-[44px] px-3.5 py-2 rounded-xl text-sm font-semibold inline-flex items-center gap-2.5 transition-colors ${
                    active
                      ? "bg-brand-purple text-white shadow-sm"
                      : "text-brand-lilac-soft hover:bg-white/10 hover:text-white"
                  }`}
                >
                  <Icon aria-hidden="true" className="w-4 h-4 shrink-0" />
                  <span className="lg:hidden">{item.shortLabel}</span>
                  <span className="hidden lg:inline">{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden lg:flex p-3 border-t border-white/10 flex-col gap-2">
          <Link
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[44px] px-3.5 rounded-xl text-sm font-medium text-brand-lilac-soft hover:bg-white/10 hover:text-white inline-flex items-center gap-2 transition-colors"
          >
            <ExternalLink aria-hidden="true" className="w-4 h-4" />
            Ver tienda pública
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="min-h-[44px] px-3.5 rounded-xl text-sm font-medium text-rose-200 hover:bg-rose-500/20 hover:text-white inline-flex items-center gap-2 transition-colors text-left"
          >
            <LogOut aria-hidden="true" className="w-4 h-4" />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="flex-1 min-w-0 p-4 sm:p-8 lg:p-10">
        <div className="max-w-6xl mx-auto space-y-6">
          <header className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h1 className="font-display text-3xl font-bold text-brand-plum">
                {title}
              </h1>
              {subtitle && (
                <p className="text-sm text-brand-muted">{subtitle}</p>
              )}
            </div>
            {actions && <div className="shrink-0">{actions}</div>}
          </header>
          {children}
        </div>
      </main>
    </div>
  );
}
