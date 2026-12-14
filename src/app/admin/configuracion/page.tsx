"use client";

import React, { useEffect, useState } from "react";
import { CalendarOff, CheckCircle2, Loader2, Plus, X } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";

interface SettingsPayload {
  businessName: string;
  whatsappPhone: string;
  bankName: string;
  bankAccountType: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
  largeOrderThreshold: number;
  depositPercentage: number;
  outsideAmssShippingFee: number;
  minLeadTimeHours: number;
  blockedDates: string[];
  orderNoticeText: string;
}

export default function AdminSettingsPage() {
  const [settings, setSettings] = useState<SettingsPayload | null>(null);
  const [newBlockedDate, setNewBlockedDate] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/settings")
      .then((res) => res.json())
      .then((d: { settings?: SettingsPayload }) => {
        if (d.settings) setSettings(d.settings);
      });
  }, []);

  const addBlockedDate = () => {
    if (!settings || !/^\d{4}-\d{2}-\d{2}$/.test(newBlockedDate)) return;
    if (settings.blockedDates.includes(newBlockedDate)) return;
    setSettings({
      ...settings,
      blockedDates: [...settings.blockedDates, newBlockedDate].sort(),
    });
    setNewBlockedDate("");
  };

  const removeBlockedDate = (dateStr: string) => {
    if (!settings) return;
    setSettings({
      ...settings,
      blockedDates: settings.blockedDates.filter((d) => d !== dateStr),
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setSaving(true);
    setSavedOk(false);
    setError(null);
    try {
      const res = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(settings),
      });
      const data = (await res.json()) as {
        settings?: SettingsPayload;
        error?: string;
      };
      if (!res.ok || !data.settings) {
        throw new Error(data.error || "No se pudo guardar la configuración.");
      }
      setSettings(data.settings);
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 3000);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <AdminShell
      title="Configuración del Negocio"
      subtitle="Ajusta el WhatsApp oficial, datos bancarios para el anticipo del 50%, reglas de envío y días cerrados."
    >
      {!settings ? (
        <div className="bg-white rounded-3xl border border-brand-lilac/50 p-12 text-center text-brand-muted flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-brand-purple" />
          Cargando configuración...
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-6">
          {savedOk && (
            <div className="rounded-2xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm font-semibold text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5" />
              Configuración guardada correctamente.
            </div>
          )}
          {error && (
            <div className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3 text-sm font-semibold text-rose-800">
              {error}
            </div>
          )}

          {/* Contacto y Banco */}
          <section className="bg-white rounded-3xl border border-brand-lilac/50 p-6 shadow-card space-y-4">
            <h2 className="font-display text-2xl font-bold text-brand-plum">
              WhatsApp y Datos Bancarios (Privados para aceptar pedidos)
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-plum mb-1">
                  Nombre de la pastelería
                </label>
                <input
                  type="text"
                  required
                  value={settings.businessName}
                  onChange={(e) =>
                    setSettings({ ...settings, businessName: e.target.value })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-brand-lilac/70 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-plum mb-1">
                  Número de WhatsApp (con código país, ej. 50370000000)
                </label>
                <input
                  type="text"
                  required
                  value={settings.whatsappPhone}
                  onChange={(e) =>
                    setSettings({ ...settings, whatsappPhone: e.target.value })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-brand-lilac/70 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-plum mb-1">
                  Banco
                </label>
                <input
                  type="text"
                  required
                  value={settings.bankName}
                  onChange={(e) =>
                    setSettings({ ...settings, bankName: e.target.value })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-brand-lilac/70 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-plum mb-1">
                  Tipo de cuenta
                </label>
                <input
                  type="text"
                  required
                  value={settings.bankAccountType}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      bankAccountType: e.target.value,
                    })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-brand-lilac/70 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-plum mb-1">
                  Número de cuenta bancaria
                </label>
                <input
                  type="text"
                  required
                  value={settings.bankAccountNumber}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      bankAccountNumber: e.target.value,
                    })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-brand-lilac/70 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-plum mb-1">
                  Titular de la cuenta
                </label>
                <input
                  type="text"
                  required
                  value={settings.bankAccountHolder}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      bankAccountHolder: e.target.value,
                    })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-brand-lilac/70 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Reglas */}
          <section className="bg-white rounded-3xl border border-brand-lilac/50 p-6 shadow-card space-y-4">
            <h2 className="font-display text-2xl font-bold text-brand-plum">
              Reglas de Pedidos y Envíos
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div>
                <label className="block text-xs font-semibold text-brand-plum mb-1">
                  Umbral pedido grande (USD)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="1"
                  value={settings.largeOrderThreshold}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      largeOrderThreshold: Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-brand-lilac/70 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-plum mb-1">
                  Anticipo requerido (%)
                </label>
                <input
                  type="number"
                  min="10"
                  max="100"
                  value={settings.depositPercentage}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      depositPercentage: Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-brand-lilac/70 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-plum mb-1">
                  Envío fuera del AMSS (USD)
                </label>
                <input
                  type="number"
                  step="0.5"
                  min="0"
                  value={settings.outsideAmssShippingFee}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      outsideAmssShippingFee: Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-brand-lilac/70 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-plum mb-1">
                  Anticipación mínima (horas)
                </label>
                <input
                  type="number"
                  min="1"
                  max="336"
                  value={settings.minLeadTimeHours}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      minLeadTimeHours: Number(e.target.value),
                    })
                  }
                  className="w-full min-h-[44px] px-3.5 rounded-xl border border-brand-lilac/70 text-sm"
                />
              </div>

              <div className="sm:col-span-2 lg:col-span-4">
                <label className="block text-xs font-semibold text-brand-plum mb-1">
                  Aviso visible al finalizar el encargo
                </label>
                <textarea
                  rows={2}
                  value={settings.orderNoticeText}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      orderNoticeText: e.target.value,
                    })
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-brand-lilac/70 text-sm"
                />
              </div>
            </div>
          </section>

          {/* Fechas bloqueadas */}
          <section className="bg-white rounded-3xl border border-brand-lilac/50 p-6 shadow-card space-y-4">
            <div className="flex items-center gap-2">
              <CalendarOff className="w-5 h-5 text-brand-purple" />
              <h2 className="font-display text-2xl font-bold text-brand-plum">
                Fechas bloqueadas en la agenda
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <input
                type="date"
                value={newBlockedDate}
                onChange={(e) => setNewBlockedDate(e.target.value)}
                className="min-h-[44px] px-3.5 rounded-xl border border-brand-lilac/70 text-sm"
              />
              <button
                type="button"
                onClick={addBlockedDate}
                className="min-h-[44px] px-5 rounded-full bg-brand-lilac-soft text-brand-plum text-sm font-semibold hover:bg-brand-purple hover:text-white inline-flex items-center gap-1.5 transition-colors"
              >
                <Plus className="w-4 h-4" />
                Bloquear fecha
              </button>
            </div>

            {settings.blockedDates.length === 0 ? (
              <p className="text-xs text-brand-muted">
                No hay fechas bloqueadas actualmente.
              </p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {settings.blockedDates.map((d) => (
                  <span
                    key={d}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-brand-cream border border-brand-lilac text-xs font-semibold text-brand-plum"
                  >
                    {d}
                    <button
                      type="button"
                      onClick={() => removeBlockedDate(d)}
                      aria-label={`Desbloquear ${d}`}
                      className="text-rose-700 hover:text-rose-900"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            )}
          </section>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="min-h-[48px] px-8 rounded-full bg-brand-purple text-white text-sm font-semibold hover:bg-brand-plum shadow-sm transition-colors"
            >
              {saving ? "Guardando..." : "Guardar configuración"}
            </button>
          </div>
        </form>
      )}
    </AdminShell>
  );
}
