"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AlertCircle, ArrowLeft, Loader2, Lock } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = (await res.json()) as { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "Credenciales inválidas.");
      }
      router.push("/admin");
      router.refresh();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "No pudimos iniciar sesión."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-brand-cream flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md space-y-6">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-purple hover:text-brand-plum min-h-[36px]"
        >
          <ArrowLeft className="w-4 h-4" />
          Volver a la tienda
        </Link>

        <div className="bg-white rounded-3xl border border-brand-lilac/60 shadow-soft p-7 sm:p-9 space-y-6">
          <div className="text-center space-y-3">
            <img
              src="/images/logo.jpeg"
              alt="Logo Debbie's Bakery"
              className="w-16 h-16 mx-auto rounded-full object-cover border-2 border-brand-lilac shadow-sm"
            />
            <div>
              <span className="text-xs font-bold uppercase tracking-widest text-brand-purple">
                Panel de Administración
              </span>
              <h1 className="font-display text-3xl font-bold text-brand-plum mt-0.5">
                Debbie&apos;s Bakery
              </h1>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm text-rose-800 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label
                htmlFor="admin-email"
                className="block text-sm font-semibold text-brand-plum mb-1.5"
              >
                Correo electrónico
              </label>
              <input
                id="admin-email"
                type="email"
                required
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="admin@debbiesbakery.sv"
                className="w-full min-h-[44px] rounded-xl border border-brand-lilac/70 bg-brand-cream/40 px-3.5 text-sm text-brand-ink focus:border-brand-purple focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="admin-password"
                className="block text-sm font-semibold text-brand-plum mb-1.5"
              >
                Contraseña
              </label>
              <input
                id="admin-password"
                type="password"
                required
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full min-h-[44px] rounded-xl border border-brand-lilac/70 bg-brand-cream/40 px-3.5 text-sm text-brand-ink focus:border-brand-purple focus:outline-none"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full min-h-[48px] rounded-full bg-brand-purple text-white text-sm font-semibold hover:bg-brand-plum active:scale-[0.98] disabled:opacity-50 inline-flex items-center justify-center gap-2 transition-all shadow-sm"
            >
              {loading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Lock className="w-4 h-4" />
              )}
              Ingresar al panel
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
