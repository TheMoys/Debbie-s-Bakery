"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  CalendarDays,
  Check,
  CheckCircle2,
  Clock,
  DollarSign,
  LayoutList,
  Loader2,
  MessageCircle,
  Search,
  X,
  XCircle,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  ORDER_STATUS_META,
  formatUSD,
  safeJsonParse,
  type CustomCakeSelection,
  type OrderStatus,
  type ProductTopping,
} from "@/lib/constants";
import {
  buildBakeryToCustomerMessage,
  buildWhatsappLink,
} from "@/lib/whatsapp";

interface AdminOrderItem {
  id: string;
  itemType: string;
  name: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  isQuoteOnly: boolean;
  variantLabel: string | null;
  toppingsJson: string;
  cakeConfigJson: string | null;
  referenceImageUrl: string | null;
  notes: string | null;
}

interface AdminOrder {
  id: string;
  code: string;
  status: OrderStatus;
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  deliveryZone: string;
  municipality: string;
  deliveryAddress: string;
  deliveryReference: string | null;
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
  customerNotes: string | null;
  adminNotes: string | null;
  rejectionReason: string | null;
  createdAt: string;
  items: AdminOrderItem[];
}

interface AdminSettings {
  bankName: string;
  bankAccountType: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
}

const STATUS_FILTERS: Array<{ value: string; label: string }> = [
  { value: "ALL", label: "Todos" },
  { value: "PENDING", label: "Pendientes" },
  { value: "ACCEPTED", label: "Aceptados" },
  { value: "IN_PREPARATION", label: "En preparación" },
  { value: "OUT_FOR_DELIVERY", label: "En camino" },
  { value: "DELIVERED", label: "Entregados" },
  { value: "REJECTED", label: "Rechazados" },
];

const WORKFLOW_ACTIONS: Array<{
  status: OrderStatus;
  label: string;
  activeClass: string;
}> = [
  {
    status: "ACCEPTED",
    label: "Aceptar pedido",
    activeClass: "bg-brand-purple text-white hover:bg-brand-plum",
  },
  {
    status: "IN_PREPARATION",
    label: "En preparación",
    activeClass: "bg-sky-700 text-white hover:bg-sky-800",
  },
  {
    status: "OUT_FOR_DELIVERY",
    label: "En camino",
    activeClass: "bg-indigo-700 text-white hover:bg-indigo-800",
  },
  {
    status: "DELIVERED",
    label: "Entregado",
    activeClass: "bg-emerald-700 text-white hover:bg-emerald-800",
  },
];

export default function AdminOrdersPage() {
  const [orders, setOrders] = useState<AdminOrder[]>([]);
  const [settings, setSettings] = useState<AdminSettings>({
    bankName: "Banco Agrícola",
    bankAccountType: "Cuenta de Ahorros",
    bankAccountNumber: "0000-0000-0000",
    bankAccountHolder: "Debbie's Bakery",
  });
  const [loading, setLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"list" | "agenda">("list");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<AdminOrder | null>(null);
  const [lightboxUrl, setLightboxUrl] = useState<string | null>(null);

  // Modal edit fields
  const [finalTotalInput, setFinalTotalInput] = useState("");
  const [adminNotesInput, setAdminNotesInput] = useState("");
  const [rejectionReasonInput, setRejectionReasonInput] = useState("");
  const [showRejectPrompt, setShowRejectPrompt] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [ordersRes, settingsRes] = await Promise.all([
        fetch("/api/admin/orders"),
        fetch("/api/admin/settings"),
      ]);
      if (ordersRes.ok) {
        const d = (await ordersRes.json()) as { orders: AdminOrder[] };
        setOrders(d.orders);
      }
      if (settingsRes.ok) {
        const s = (await settingsRes.json()) as { settings: AdminSettings };
        setSettings(s.settings);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (lightboxUrl) {
        setLightboxUrl(null);
      } else if (selectedOrder) {
        setSelectedOrder(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [lightboxUrl, selectedOrder]);

  const openOrder = (order: AdminOrder) => {
    setSelectedOrder(order);
    setFinalTotalInput(
      order.finalTotal !== null ? String(order.finalTotal) : ""
    );
    setAdminNotesInput(order.adminNotes ?? "");
    setRejectionReasonInput(order.rejectionReason ?? "");
    setShowRejectPrompt(false);
    setSaveMessage(null);
    setSaveError(null);
  };

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((o) => {
      if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
      if (!q) return true;
      return (
        o.code.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.toLowerCase().includes(q) ||
        o.municipality.toLowerCase().includes(q)
      );
    });
  }, [orders, statusFilter, search]);

  const agendaGroups = useMemo(() => {
    const map = new Map<string, AdminOrder[]>();
    for (const o of filteredOrders) {
      const list = map.get(o.deliveryDate) ?? [];
      list.push(o);
      map.set(o.deliveryDate, list);
    }
    return Array.from(map.entries()).sort(([a], [b]) => a.localeCompare(b));
  }, [filteredOrders]);

  const kpis = useMemo(() => {
    const pending = orders.filter((o) => o.status === "PENDING").length;
    const activeDeliveries = orders.filter((o) =>
      ["ACCEPTED", "IN_PREPARATION", "OUT_FOR_DELIVERY"].includes(o.status)
    ).length;
    const pendingDeposits = orders.filter(
      (o) =>
        o.requiresDeposit &&
        !o.depositReceived &&
        o.status !== "REJECTED" &&
        o.status !== "DELIVERED"
    ).length;
    return { pending, activeDeliveries, pendingDeposits, total: orders.length };
  }, [orders]);

  const patchOrder = async (payload: Record<string, unknown>) => {
    if (!selectedOrder) return;
    setSaving(true);
    setSaveError(null);
    setSaveMessage(null);
    try {
      const res = await fetch(`/api/admin/orders/${selectedOrder.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        order?: AdminOrder;
        emailNotification?: {
          attempted: boolean;
          sent: boolean;
          skippedReason?: string;
        };
        error?: string;
      };
      if (!res.ok || !data.order) {
        throw new Error(data.error || "No se pudo actualizar el pedido.");
      }
      setSelectedOrder(data.order);
      setOrders((prev) =>
        prev.map((item) => (item.id === data.order!.id ? data.order! : item))
      );
      setShowRejectPrompt(false);

      const emailInfo = data.emailNotification;
      if (emailInfo?.sent) {
        setSaveMessage("Cambios guardados y correo enviado al cliente.");
      } else if (emailInfo?.skippedReason === "NO_CUSTOMER_EMAIL") {
        setSaveMessage(
          "Cambios guardados (el cliente no dejó correo electrónico)."
        );
      } else if (emailInfo?.skippedReason === "SMTP_NOT_CONFIGURED") {
        setSaveMessage(
          "Cambios guardados (configura GMAIL_APP_PASSWORD para enviar correos)."
        );
      } else if (emailInfo?.attempted && !emailInfo?.sent) {
        setSaveMessage(
          "Cambios guardados, pero falló el envío de correo al cliente."
        );
      } else {
        setSaveMessage("Cambios guardados correctamente.");
      }
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : "Error al guardar.");
    } finally {
      setSaving(false);
    }
  };

  const handleSaveDetails = (e: React.FormEvent) => {
    e.preventDefault();
    const parsedFinal =
      finalTotalInput.trim() === "" ? null : Number(finalTotalInput);
    if (
      parsedFinal !== null &&
      (Number.isNaN(parsedFinal) || parsedFinal < 0)
    ) {
      setSaveError("El precio final debe ser un número válido.");
      return;
    }
    patchOrder({
      finalTotal: parsedFinal,
      adminNotes: adminNotesInput.trim() || null,
      rejectionReason: rejectionReasonInput.trim() || null,
    });
  };

  const customerWhatsappUrl = selectedOrder
    ? buildWhatsappLink(
        selectedOrder.customerPhone,
        buildBakeryToCustomerMessage({
          order: selectedOrder,
          status: selectedOrder.status,
          ...settings,
        })
      )
    : "#";

  const viewToggle = (
    <div
      className="inline-flex rounded-full bg-white p-1 border border-brand-purple/40 shadow-sm"
      role="group"
      aria-label="Modo de vista"
    >
      <button
        type="button"
        aria-pressed={viewMode === "list"}
        onClick={() => setViewMode("list")}
        className={`min-h-[44px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
          viewMode === "list"
            ? "bg-brand-purple text-white"
            : "text-brand-plum hover:bg-brand-lilac-soft"
        }`}
      >
        <LayoutList aria-hidden="true" className="w-4 h-4" />
        Lista
      </button>
      <button
        type="button"
        aria-pressed={viewMode === "agenda"}
        onClick={() => setViewMode("agenda")}
        className={`min-h-[44px] px-4 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
          viewMode === "agenda"
            ? "bg-brand-purple text-white"
            : "text-brand-plum hover:bg-brand-lilac-soft"
        }`}
      >
        <CalendarDays aria-hidden="true" className="w-4 h-4" />
        Agenda por fecha
      </button>
    </div>
  );

  return (
    <AdminShell
      title="Pedidos y Agenda"
      subtitle="Revisa solicitudes entrantes, ajusta cotizaciones y verifica anticipos del 50%."
      actions={viewToggle}
    >
      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl border border-brand-lilac/60 p-5 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Por revisar
          </p>
          <p className="font-display text-3xl font-bold text-amber-800 mt-1 tabular-nums">
            {kpis.pending}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-brand-lilac/60 p-5 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Entregas activas
          </p>
          <p className="font-display text-3xl font-bold text-brand-purple mt-1 tabular-nums">
            {kpis.activeDeliveries}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-brand-lilac/60 p-5 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Anticipos pendientes
          </p>
          <p className="font-display text-3xl font-bold text-brand-plum mt-1 tabular-nums">
            {kpis.pendingDeposits}
          </p>
        </div>
        <div className="bg-white rounded-2xl border border-brand-lilac/60 p-5 shadow-card">
          <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
            Total pedidos
          </p>
          <p className="font-display text-3xl font-bold text-brand-ink mt-1 tabular-nums">
            {kpis.total}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-brand-lilac/60 p-4 shadow-card space-y-4">
        <div className="relative max-w-md">
          <Search
            aria-hidden="true"
            className="w-4 h-4 text-brand-muted absolute left-3.5 top-1/2 -translate-y-1/2"
          />
          <input
            type="text"
            aria-label="Buscar pedidos por código, cliente, teléfono o municipio"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por código, cliente, teléfono o municipio..."
            className="w-full min-h-[44px] pl-10 pr-4 rounded-xl border border-brand-purple/50 bg-brand-cream/40 text-sm text-brand-ink placeholder:text-brand-muted"
          />
        </div>

        <div
          className="flex flex-wrap gap-2"
          role="group"
          aria-label="Filtrar pedidos por estado"
        >
          {STATUS_FILTERS.map((f) => (
            <button
              key={f.value}
              type="button"
              aria-pressed={statusFilter === f.value}
              onClick={() => setStatusFilter(f.value)}
              className={`min-h-[44px] px-4 rounded-full text-xs font-semibold transition-colors ${
                statusFilter === f.value
                  ? "bg-brand-plum text-white"
                  : "bg-brand-cream text-brand-plum border border-brand-purple/25 hover:bg-brand-lilac-soft"
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Orders Display */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-brand-lilac/60 p-12 text-center text-brand-muted flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-brand-purple" />
          Cargando pedidos...
        </div>
      ) : filteredOrders.length === 0 ? (
        <div className="bg-white rounded-3xl border border-brand-lilac/60 p-12 text-center text-brand-muted">
          No hay pedidos que coincidan con este filtro.
        </div>
      ) : viewMode === "list" ? (
        <div className="grid grid-cols-1 gap-3">
          {filteredOrders.map((order) => {
            const meta = ORDER_STATUS_META[order.status];
            const effectiveTotal = order.finalTotal ?? order.totalEstimated;
            return (
              <button
                key={order.id}
                type="button"
                onClick={() => openOrder(order)}
                className="w-full text-left bg-white rounded-2xl border border-brand-lilac/60 hover:border-brand-purple p-5 shadow-card transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-bold text-brand-plum tabular-nums">
                      {order.code}
                    </span>
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${meta.badgeClass}`}
                    >
                      {meta.label}
                    </span>
                    {order.requiresDeposit && (
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                          order.depositReceived
                            ? "bg-emerald-100 text-emerald-800"
                            : "bg-brand-lilac-soft text-brand-plum"
                        }`}
                      >
                        {order.depositReceived
                          ? "Anticipo 50% OK"
                          : `Anticipo ${formatUSD(order.depositAmount)}`}
                      </span>
                    )}
                  </div>
                  <p className="font-semibold text-brand-ink">
                    {order.customerName} · {order.customerPhone}
                  </p>
                  <p className="text-xs text-brand-muted">
                    Entrega: <strong>{order.deliveryDate}</strong> (
                    {order.deliveryTimeSlot}) · {order.municipality}
                  </p>
                </div>

                <div className="text-left sm:text-right shrink-0">
                  <p className="text-xl font-bold text-brand-plum tabular-nums">
                    {formatUSD(effectiveTotal)}
                  </p>
                  <p className="text-xs text-brand-muted">
                    {order.items.length} ítem(s)
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      ) : (
        <div className="space-y-6">
          {agendaGroups.map(([dateStr, dayOrders]) => (
            <section
              key={dateStr}
              className="bg-white rounded-3xl border border-brand-lilac/60 p-5 sm:p-6 shadow-card space-y-3"
            >
              <div className="flex items-center justify-between border-b border-brand-lilac/40 pb-3">
                <h2 className="font-display text-xl font-bold text-brand-plum">
                  Entrega: {dateStr}
                </h2>
                <span className="px-3 py-1 rounded-full bg-brand-lilac-soft text-brand-plum text-xs font-bold tabular-nums">
                  {dayOrders.length} pedido(s)
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {dayOrders.map((order) => {
                  const meta = ORDER_STATUS_META[order.status];
                  const effectiveTotal = order.finalTotal ?? order.totalEstimated;
                  return (
                    <button
                      key={order.id}
                      type="button"
                      onClick={() => openOrder(order)}
                      className="text-left bg-brand-cream/60 hover:bg-brand-lilac-soft/40 rounded-2xl border border-brand-purple/30 p-4 transition-colors space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-sm text-brand-plum tabular-nums">
                          {order.code} · {order.deliveryTimeSlot}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${meta.badgeClass}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-brand-ink">
                        {order.customerName} ({order.municipality})
                      </p>
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="text-brand-muted truncate">
                          {order.items
                            .map((i) => `${i.quantity}x ${i.name}`)
                            .join(" · ")}
                        </span>
                        <span className="font-bold text-brand-plum tabular-nums shrink-0">
                          {formatUSD(effectiveTotal)}
                        </span>
                      </div>
                      {order.requiresDeposit && (
                        <span
                          className={`inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold ${
                            order.depositReceived
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-brand-lilac-soft text-brand-plum"
                          }`}
                        >
                          {order.depositReceived
                            ? "Anticipo 50% OK"
                            : `Anticipo pendiente: ${formatUSD(
                                order.depositAmount
                              )}`}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Order Detail Modal (Side-to-Side) */}
      {selectedOrder && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Detalle del pedido ${selectedOrder.code}`}
        >
          <div
            className="fixed inset-0 bg-brand-ink/50 backdrop-blur-[2px]"
            onClick={() => setSelectedOrder(null)}
          />

          <div className="relative z-10 w-full max-w-5xl bg-brand-cream rounded-3xl shadow-2xl border border-brand-lilac/60 max-h-[92vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-white border-b border-brand-lilac/40 flex items-center justify-between gap-4">
              <div className="flex flex-wrap items-center gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-purple">
                    Pedido {selectedOrder.code}
                  </span>
                  <h2 className="font-display text-2xl font-bold text-brand-plum">
                    {selectedOrder.customerName}
                  </h2>
                </div>
                <span
                  className={`px-3 py-1 rounded-full text-xs font-bold border ${
                    ORDER_STATUS_META[selectedOrder.status].badgeClass
                  }`}
                >
                  {ORDER_STATUS_META[selectedOrder.status].label}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                aria-label="Cerrar detalle"
                className="w-11 h-11 rounded-full hover:bg-brand-lilac-soft inline-flex items-center justify-center text-brand-plum shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex-1 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Columna izquierda: Datos de entrega y productos (sin cajas anidadas) */}
              <div className="lg:col-span-7 space-y-5">
                <section className="bg-white rounded-2xl border border-brand-lilac/60 p-5 grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
                  <div>
                    <p className="text-xs text-brand-muted">
                      Teléfono / WhatsApp
                    </p>
                    <p className="font-semibold text-brand-plum">
                      {selectedOrder.customerPhone}
                    </p>
                    {selectedOrder.customerEmail && (
                      <p className="text-xs text-brand-muted">
                        {selectedOrder.customerEmail}
                      </p>
                    )}
                  </div>
                  <div>
                    <p className="text-xs text-brand-muted">
                      Entrega programada
                    </p>
                    <p className="font-semibold text-brand-plum">
                      {selectedOrder.deliveryDate} ·{" "}
                      {selectedOrder.deliveryTimeSlot}
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <p className="text-xs text-brand-muted">
                      Dirección (
                      {selectedOrder.deliveryZone === "AMSS"
                        ? "AMSS"
                        : "Fuera AMSS"}{" "}
                      · {selectedOrder.municipality})
                    </p>
                    <p className="font-medium text-brand-ink">
                      {selectedOrder.deliveryAddress}
                      {selectedOrder.deliveryReference
                        ? ` · Ref: ${selectedOrder.deliveryReference}`
                        : ""}
                    </p>
                  </div>
                  {selectedOrder.customerNotes && (
                    <div className="sm:col-span-2 bg-brand-cream rounded-xl p-3 text-xs text-brand-plum">
                      <strong>Notas del cliente:</strong>{" "}
                      {selectedOrder.customerNotes}
                    </div>
                  )}
                </section>

                <section className="bg-white rounded-2xl border border-brand-lilac/60 p-5">
                  <h3 className="font-semibold text-sm text-brand-plum pb-3 border-b border-brand-lilac/40">
                    Productos y personalización
                  </h3>
                  <div className="divide-y divide-brand-lilac/40">
                    {selectedOrder.items.map((item) => {
                      const toppings = safeJsonParse<ProductTopping[]>(
                        item.toppingsJson,
                        []
                      );
                      const cakeCfg = item.cakeConfigJson
                        ? safeJsonParse<CustomCakeSelection | null>(
                            item.cakeConfigJson,
                            null
                          )
                        : null;

                      return (
                        <div key={item.id} className="py-3.5 text-sm space-y-1.5">
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <p className="font-bold text-brand-plum">
                                {item.quantity}× {item.name}
                                {item.variantLabel
                                  ? ` (${item.variantLabel})`
                                  : ""}
                              </p>
                              {toppings.length > 0 && (
                                <p className="text-xs text-brand-muted">
                                  Toppings:{" "}
                                  {toppings.map((t) => t.label).join(", ")}
                                </p>
                              )}
                            </div>
                            <span className="font-bold text-brand-plum tabular-nums shrink-0">
                              {formatUSD(item.lineTotal)}
                            </span>
                          </div>

                          {cakeCfg && (
                            <div className="text-xs text-brand-ink space-y-0.5 pl-3 border-l-2 border-brand-purple/40">
                              <p>
                                <strong>Capas:</strong> {cakeCfg.sizeName} ·{" "}
                                {cakeCfg.spongeName} ·{" "}
                                {cakeCfg.fillingNames.join(" + ")} ·{" "}
                                {cakeCfg.frostingName}
                              </p>
                              {cakeCfg.dedication && (
                                <p>
                                  <strong>Dedicatoria:</strong> &ldquo;
                                  {cakeCfg.dedication}&rdquo;
                                </p>
                              )}
                              {cakeCfg.decorationNotes && (
                                <p>
                                  <strong>Decoración:</strong>{" "}
                                  {cakeCfg.decorationNotes}
                                </p>
                              )}
                            </div>
                          )}

                          {item.notes && (
                            <p className="text-xs text-brand-muted italic">
                              Nota: {item.notes}
                            </p>
                          )}

                          {item.referenceImageUrl && (
                            <button
                              type="button"
                              onClick={() =>
                                setLightboxUrl(item.referenceImageUrl)
                              }
                              className="inline-flex items-center gap-2 text-xs font-semibold text-brand-purple hover:underline pt-1"
                            >
                              <img
                                src={item.referenceImageUrl}
                                alt="Referencia del cliente"
                                className="w-12 h-12 rounded-lg object-cover border border-brand-purple/40"
                              />
                              Ampliar foto de referencia
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </section>
              </div>

              {/* Columna derecha: Flujo de estado, anticipo, precio, notas y WhatsApp */}
              <div className="lg:col-span-5 bg-white rounded-2xl border border-brand-lilac/60 p-5 space-y-5">
                {saveMessage && (
                  <div
                    role="status"
                    className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs font-semibold text-emerald-800"
                  >
                    {saveMessage}
                  </div>
                )}
                {saveError && (
                  <div
                    role="alert"
                    className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-800"
                  >
                    {saveError}
                  </div>
                )}

                <div className="space-y-2.5">
                  <p className="text-xs font-bold uppercase tracking-wider text-brand-muted">
                    Actualizar estado
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {WORKFLOW_ACTIONS.map((action) => {
                      const isCurrent = selectedOrder.status === action.status;
                      return (
                        <button
                          key={action.status}
                          type="button"
                          disabled={saving || isCurrent}
                          onClick={() => patchOrder({ status: action.status })}
                          className={`min-h-[44px] px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                            isCurrent
                              ? "bg-brand-cream text-brand-muted border border-brand-purple/30 cursor-default"
                              : action.activeClass
                          }`}
                        >
                          {action.status === "ACCEPTED" && (
                            <Check className="w-3.5 h-3.5" />
                          )}
                          {action.label}
                        </button>
                      );
                    })}

                    {selectedOrder.status !== "REJECTED" && (
                      <button
                        type="button"
                        disabled={saving}
                        onClick={() => setShowRejectPrompt((prev) => !prev)}
                        className="min-h-[44px] px-3.5 rounded-full bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800 inline-flex items-center gap-1.5"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        Rechazar
                      </button>
                    )}
                  </div>

                  {showRejectPrompt && (
                    <div className="rounded-2xl bg-rose-50 border border-rose-200 p-3.5 space-y-2.5">
                      <label
                        htmlFor="inline-reject-reason"
                        className="block text-xs font-bold text-rose-900"
                      >
                        Motivo de rechazo (obligatorio)
                      </label>
                      <input
                        id="inline-reject-reason"
                        type="text"
                        value={rejectionReasonInput}
                        onChange={(e) => setRejectionReasonInput(e.target.value)}
                        placeholder="Ej. Agenda llena para esa fecha"
                        className="w-full min-h-[42px] px-3 rounded-xl border border-rose-300 bg-white text-sm text-brand-ink"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          disabled={saving}
                          onClick={() =>
                            patchOrder({
                              status: "REJECTED",
                              rejectionReason: rejectionReasonInput.trim(),
                            })
                          }
                          className="min-h-[40px] px-4 rounded-full bg-rose-700 text-white text-xs font-semibold hover:bg-rose-800"
                        >
                          Confirmar rechazo
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowRejectPrompt(false)}
                          className="min-h-[40px] px-3 rounded-full text-xs font-semibold text-rose-900 hover:bg-rose-100"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {selectedOrder.requiresDeposit && (
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      patchOrder({
                        depositReceived: !selectedOrder.depositReceived,
                      })
                    }
                    className={`w-full min-h-[44px] px-4 rounded-full text-xs font-bold inline-flex items-center justify-center gap-2 border transition-colors ${
                      selectedOrder.depositReceived
                        ? "bg-emerald-700 text-white border-emerald-700"
                        : "bg-brand-lilac-soft text-brand-plum border-brand-purple hover:bg-brand-purple hover:text-white"
                    }`}
                  >
                    {selectedOrder.depositReceived ? (
                      <CheckCircle2 className="w-4 h-4" />
                    ) : (
                      <Clock className="w-4 h-4" />
                    )}
                    {selectedOrder.depositReceived
                      ? `Anticipo 50% recibido (${formatUSD(
                          selectedOrder.depositAmount
                        )})`
                      : `Marcar anticipo recibido (${formatUSD(
                          selectedOrder.depositAmount
                        )})`}
                  </button>
                )}

                <form
                  onSubmit={handleSaveDetails}
                  className="space-y-3 pt-3 border-t border-brand-lilac/40"
                >
                  <div>
                    <label
                      htmlFor="order-final-total"
                      className="block text-xs font-semibold text-brand-plum mb-1"
                    >
                      Precio final (opcional · est.{" "}
                      {formatUSD(selectedOrder.totalEstimated)})
                    </label>
                    <div className="relative">
                      <DollarSign
                        aria-hidden="true"
                        className="w-4 h-4 text-brand-muted absolute left-3 top-1/2 -translate-y-1/2"
                      />
                      <input
                        id="order-final-total"
                        type="number"
                        step="0.01"
                        min="0"
                        value={finalTotalInput}
                        onChange={(e) => setFinalTotalInput(e.target.value)}
                        placeholder={String(selectedOrder.totalEstimated)}
                        className="w-full min-h-[44px] pl-8 pr-3 rounded-xl border border-brand-purple/50 text-sm text-brand-ink"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="order-admin-notes"
                      className="block text-xs font-semibold text-brand-plum mb-1"
                    >
                      Notas internas de Debbie
                    </label>
                    <textarea
                      id="order-admin-notes"
                      rows={2}
                      value={adminNotesInput}
                      onChange={(e) => setAdminNotesInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-brand-purple/50 text-sm text-brand-ink"
                    />
                  </div>

                  <div className="flex flex-col gap-2.5 pt-1">
                    <button
                      type="submit"
                      disabled={saving}
                      className="w-full min-h-[44px] px-5 rounded-full bg-brand-plum text-white text-xs font-semibold hover:bg-brand-purple transition-colors"
                    >
                      {saving ? "Guardando..." : "Guardar precio y notas"}
                    </button>

                    <a
                      href={customerWhatsappUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="w-full min-h-[44px] px-5 rounded-full bg-emerald-700 text-white text-xs font-semibold hover:bg-emerald-800 inline-flex items-center justify-center gap-2 transition-colors"
                    >
                      <MessageCircle aria-hidden="true" className="w-4 h-4" />
                      Enviar por WhatsApp
                    </a>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Lightbox */}
      {lightboxUrl && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Imagen de referencia ampliada"
          className="fixed inset-0 z-[60] bg-black/85 flex items-center justify-center p-4"
          onClick={() => setLightboxUrl(null)}
        >
          <button
            type="button"
            onClick={() => setLightboxUrl(null)}
            aria-label="Cerrar imagen ampliada"
            className="absolute top-4 right-4 w-11 h-11 rounded-full bg-white text-brand-plum inline-flex items-center justify-center shadow-lg"
          >
            <X className="w-5 h-5" />
          </button>
          <img
            src={lightboxUrl}
            alt="Referencia ampliada"
            onClick={(e) => e.stopPropagation()}
            className="max-w-full max-h-[85vh] rounded-2xl object-contain"
          />
        </div>
      )}
    </AdminShell>
  );
}
