"use client";

import React, { Suspense, useCallback, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Search,
  XCircle,
} from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { CartDrawer } from "@/components/store/CartDrawer";
import {
  ORDER_STATUS_META,
  formatUSD,
  safeJsonParse,
  type CustomCakeSelection,
  type OrderStatus,
} from "@/lib/constants";

interface TrackedOrder {
  code: string;
  status: OrderStatus;
  customerName: string;
  deliveryZone: string;
  municipality: string;
  deliveryAddress: string;
  deliveryDate: string;
  deliveryTimeSlot: string;
  subtotalEstimated: number;
  shippingFee: number;
  totalEstimated: number;
  finalTotal: number | null;
  hasQuoteItems: boolean;
  requiresDeposit: boolean;
  depositAmount: number;
  depositReceived: boolean;
  rejectionReason: string | null;
  createdAt: string;
  items: Array<{
    id: string;
    itemType: string;
    name: string;
    quantity: number;
    lineTotal: number;
    isQuoteOnly: boolean;
    variantLabel: string | null;
    toppingsJson: string;
    cakeConfigJson: string | null;
    notes: string | null;
  }>;
}

const TIMELINE_STEPS: OrderStatus[] = [
  "PENDING",
  "ACCEPTED",
  "IN_PREPARATION",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
];

function TrackingContent() {
  const searchParams = useSearchParams();
  const initialCode = searchParams.get("code") || "";

  const [codeInput, setCodeInput] = useState(initialCode);
  const [order, setOrder] = useState<TrackedOrder | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchOrder = useCallback(async (targetCode: string) => {
    const clean = targetCode.trim().toUpperCase();
    if (!clean) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/orders/track?code=${encodeURIComponent(clean)}`
      );
      const data = (await res.json()) as {
        order?: TrackedOrder;
        error?: string;
      };
      if (!res.ok || !data.order) {
        setOrder(null);
        throw new Error(
          data.error || "No encontramos ningún pedido con ese código."
        );
      }
      setOrder(data.order);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al consultar.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (initialCode) {
      fetchOrder(initialCode);
    }
  }, [initialCode, fetchOrder]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchOrder(codeInput);
  };

  const statusMeta = order ? ORDER_STATUS_META[order.status] : null;
  const effectiveTotal = order
    ? order.finalTotal ?? order.totalEstimated
    : 0;

  return (
    <div
      className={`${
        order ? "max-w-5xl" : "max-w-3xl"
      } mx-auto px-4 sm:px-6 lg:px-8 space-y-8 transition-all`}
    >
      <div className="text-center space-y-2 max-w-2xl mx-auto">
        <span className="text-xs font-bold uppercase tracking-widest text-brand-purple">
          Seguimiento en tiempo real
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-plum">
          Consulta el estado de tu encargo
        </h1>
        <p className="text-sm text-brand-muted">
          Revisa el avance de preparación y confirmación de entrega con tu código
          de pedido.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="max-w-2xl mx-auto bg-white rounded-full border border-brand-purple/50 focus-within:ring-2 focus-within:ring-brand-purple focus-within:ring-offset-2 shadow-card p-2 flex items-center gap-2"
      >
        <input
          type="text"
          value={codeInput}
          onChange={(e) => setCodeInput(e.target.value.toUpperCase())}
          placeholder="Código de pedido (ej. DB-2026-A1B2)"
          aria-label="Código de pedido"
          className="flex-1 min-h-[44px] bg-transparent px-4 text-sm sm:text-base font-semibold text-brand-plum placeholder:text-brand-muted focus:outline-none uppercase"
        />
        <button
          type="submit"
          disabled={loading}
          className="min-h-[44px] px-6 rounded-full bg-brand-purple text-white text-sm font-semibold hover:bg-brand-plum inline-flex items-center gap-2 transition-colors shrink-0"
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Search aria-hidden="true" className="w-4 h-4" />
          )}
          Consultar
        </button>
      </form>

      {error && (
        <div
          role="alert"
          className="max-w-2xl mx-auto rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3.5 text-sm text-rose-800 flex items-center gap-2.5"
        >
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {order && statusMeta && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Izquierda: Estado, timeline, entrega y anticipo */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-brand-lilac/60 shadow-soft p-6 sm:p-8 space-y-6">
            <div className="flex flex-wrap items-start justify-between gap-4 border-b border-brand-lilac/40 pb-5">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Pedido {order.code}
                </p>
                <h2 className="font-display text-2xl font-bold text-brand-plum mt-0.5">
                  {order.customerName}
                </h2>
                <p className="text-sm text-brand-muted mt-1 flex items-start gap-1.5">
                  <MapPin
                    aria-hidden="true"
                    className="w-4 h-4 text-brand-purple shrink-0 mt-0.5"
                  />
                  <span>
                    {order.municipality} · {order.deliveryAddress}
                    <span className="block text-xs">
                      Entrega: {order.deliveryDate} ({order.deliveryTimeSlot})
                    </span>
                  </span>
                </p>
              </div>
              <span
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold border ${statusMeta.badgeClass}`}
              >
                {statusMeta.label}
              </span>
            </div>

            {order.status === "REJECTED" ? (
              <div className="rounded-2xl bg-rose-50 border border-rose-200 p-4 flex items-start gap-3 text-sm text-rose-900">
                <XCircle className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="font-bold">Encargo no aceptado</p>
                  <p className="mt-1">
                    {order.rejectionReason ||
                      "No pudimos confirmar este pedido para la fecha solicitada."}
                  </p>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <p className="text-sm text-brand-plum font-medium">
                  {statusMeta.description}
                </p>
                <ol
                  aria-label="Progreso del pedido"
                  className="flex flex-col sm:grid sm:grid-cols-5 gap-3 sm:gap-2 pt-1"
                >
                  {TIMELINE_STEPS.map((stepStatus, idx) => {
                    const active = statusMeta.stepIndex >= idx;
                    const isCurrent = statusMeta.stepIndex === idx;
                    const meta = ORDER_STATUS_META[stepStatus];
                    return (
                      <li
                        key={stepStatus}
                        aria-current={isCurrent ? "step" : undefined}
                        className="flex sm:flex-col items-center sm:text-center gap-3 sm:gap-1.5"
                      >
                        <div
                          className={`w-3 h-3 sm:w-full sm:h-2 rounded-full shrink-0 transition-colors ${
                            active ? "bg-brand-purple" : "bg-brand-lilac-soft"
                          }`}
                        />
                        <span
                          className={`text-xs font-semibold leading-tight ${
                            active ? "text-brand-plum" : "text-brand-muted"
                          }`}
                        >
                          {meta.label}
                        </span>
                      </li>
                    );
                  })}
                </ol>
              </div>
            )}

            {order.requiresDeposit && order.status !== "REJECTED" && (
              <div
                className={`rounded-2xl p-4 border text-sm flex items-center gap-3 ${
                  order.depositReceived
                    ? "bg-emerald-50 border-emerald-200 text-emerald-900"
                    : "bg-brand-lilac-soft/60 border-brand-lilac text-brand-plum"
                }`}
              >
                {order.depositReceived ? (
                  <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                ) : (
                  <Clock className="w-5 h-5 text-brand-purple shrink-0" />
                )}
                <div>
                  <p className="font-bold tabular-nums">
                    Anticipo 50%: {formatUSD(order.depositAmount)}
                  </p>
                  <p className="text-xs">
                    {order.depositReceived
                      ? "Anticipo verificado por Debbie's Bakery."
                      : "Pendiente de verificación por transferencia bancaria."}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Derecha: Productos y desglose */}
          <aside className="lg:col-span-5 bg-white rounded-3xl border border-brand-lilac/60 shadow-soft p-6 sm:p-7 space-y-4">
            <h3 className="font-display text-xl font-bold text-brand-plum">
              Detalle de productos
            </h3>
            <div className="divide-y divide-brand-lilac/30">
              {order.items.map((item) => {
                const cakeCfg = item.cakeConfigJson
                  ? safeJsonParse<CustomCakeSelection | null>(
                      item.cakeConfigJson,
                      null
                    )
                  : null;
                return (
                  <div
                    key={item.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-start justify-between gap-3 text-sm"
                  >
                    <div>
                      <p className="font-semibold text-brand-plum">
                        {item.quantity}× {item.name}
                        {item.variantLabel ? ` (${item.variantLabel})` : ""}
                      </p>
                      {cakeCfg && (
                        <p className="text-xs text-brand-muted mt-0.5">
                          {cakeCfg.spongeName} ·{" "}
                          {cakeCfg.fillingNames.join(" + ")} ·{" "}
                          {cakeCfg.frostingName}
                        </p>
                      )}
                      {item.notes && (
                        <p className="text-xs text-brand-muted italic mt-0.5">
                          {item.notes}
                        </p>
                      )}
                    </div>
                    <span className="font-bold text-brand-plum tabular-nums shrink-0">
                      {formatUSD(item.lineTotal)}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="pt-3 border-t border-brand-lilac/40 space-y-1.5 text-sm">
              <div className="flex justify-between text-brand-muted">
                <span>Subtotal</span>
                <span className="tabular-nums">
                  {formatUSD(order.subtotalEstimated)}
                </span>
              </div>
              <div className="flex justify-between text-brand-muted">
                <span>Envío ({order.deliveryZone === "AMSS" ? "AMSS" : "Fuera AMSS"})</span>
                <span className="tabular-nums">
                  {order.shippingFee === 0
                    ? "Gratis"
                    : formatUSD(order.shippingFee)}
                </span>
              </div>
              <div className="pt-2 border-t border-brand-lilac/40 flex items-center justify-between text-base">
                <span className="font-bold text-brand-plum">
                  {order.finalTotal !== null
                    ? "Total confirmado"
                    : "Total estimado"}
                </span>
                <span className="font-bold text-xl text-brand-plum tabular-nums">
                  {formatUSD(effectiveTotal)}
                </span>
              </div>
            </div>
          </aside>
        </div>
      )}
    </div>
  );
}

export default function SeguimientoPage() {
  return (
    <>
      <Navbar />
      <main className="flex-1 py-12 sm:py-16">
        <Suspense
          fallback={
            <div className="max-w-3xl mx-auto px-4 text-center py-12 text-brand-muted">
              Cargando seguimiento...
            </div>
          }
        >
          <TrackingContent />
        </Suspense>
      </main>
      <Footer />
      <CartDrawer />
    </>
  );
}
