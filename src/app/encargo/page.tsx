"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Loader2,
  MapPin,
  MessageCircle,
  Search,
  ShoppingBag,
} from "lucide-react";
import { Navbar } from "@/components/store/Navbar";
import { Footer } from "@/components/store/Footer";
import { CartDrawer } from "@/components/store/CartDrawer";
import { useCart } from "@/context/CartContext";
import {
  AMSS_MUNICIPALITIES,
  DELIVERY_TIME_SLOTS,
  formatUSD,
  type PublicBusinessSettings,
} from "@/lib/constants";
import { getMinDeliveryDateStr } from "@/lib/business-rules";

interface OrderResponse {
  order: {
    id: string;
    code: string;
    status: string;
    deliveryZone: string;
    municipality: string;
    deliveryDate: string;
    deliveryTimeSlot: string;
    subtotalEstimated: number;
    shippingFee: number;
    totalEstimated: number;
    hasQuoteItems: boolean;
    requiresDeposit: boolean;
    depositAmount: number;
  };
  whatsappUrl: string;
}

export default function EncargoPage() {
  const {
    items,
    subtotalEstimated,
    hasCustomCake,
    hasQuoteItems,
    clearCart,
  } = useCart();

  const [settings, setSettings] = useState<PublicBusinessSettings>({
    businessName: "Debbie's Bakery",
    whatsappPhone: "50370000000",
    largeOrderThreshold: 40,
    depositPercentage: 50,
    outsideAmssShippingFee: 3,
    minLeadTimeHours: 48,
    blockedDates: [],
    orderNoticeText:
      "Todos los encargos requieren mínimo 48 horas de anticipación.",
  });

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [deliveryZone, setDeliveryZone] = useState<"AMSS" | "OUTSIDE_AMSS">(
    "AMSS"
  );
  const [municipality, setMunicipality] = useState<string>(
    AMSS_MUNICIPALITIES[0]
  );
  const [outsideCity, setOutsideCity] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryReference, setDeliveryReference] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliveryTimeSlot, setDeliveryTimeSlot] = useState<string>(
    DELIVERY_TIME_SLOTS[0]
  );
  const [customerNotes, setCustomerNotes] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<OrderResponse | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    fetch("/api/catalog")
      .then((res) => res.json())
      .then((data: { settings?: PublicBusinessSettings }) => {
        if (data.settings) {
          setSettings(data.settings);
          setDeliveryDate(
            (prev) =>
              prev || getMinDeliveryDateStr(data.settings!.minLeadTimeHours)
          );
        }
      })
      .catch(() => {
        setDeliveryDate((prev) => prev || getMinDeliveryDateStr(48));
      });
  }, []);

  const minDateStr = useMemo(
    () => getMinDeliveryDateStr(settings.minLeadTimeHours),
    [settings.minLeadTimeHours]
  );

  useEffect(() => {
    if (!deliveryDate) {
      setDeliveryDate(minDateStr);
    }
  }, [deliveryDate, minDateStr]);

  const isDateBlocked = settings.blockedDates.includes(deliveryDate);

  const shippingFee =
    deliveryZone === "AMSS" ? 0 : settings.outsideAmssShippingFee;
  const totalEstimated =
    Math.round((subtotalEstimated + shippingFee) * 100) / 100;
  const requiresDeposit =
    hasCustomCake ||
    hasQuoteItems ||
    subtotalEstimated >= settings.largeOrderThreshold;
  const depositAmount = requiresDeposit
    ? Math.round(
        ((totalEstimated * settings.depositPercentage) / 100) * 100
      ) / 100
    : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (items.length === 0) {
      setError("Tu encargo está vacío. Agrega al menos un postre o pastel.");
      return;
    }

    if (isDateBlocked) {
      setError(
        "La fecha elegida está bloqueada en nuestra agenda. Selecciona otro día."
      );
      return;
    }

    const chosenMunicipality =
      deliveryZone === "AMSS" ? municipality : outsideCity.trim();
    if (!chosenMunicipality) {
      setError("Indica el municipio o ciudad de entrega.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        customerName,
        customerPhone,
        customerEmail,
        deliveryZone,
        municipality: chosenMunicipality,
        deliveryAddress,
        deliveryReference,
        deliveryDate,
        deliveryTimeSlot,
        customerNotes,
        items: items.map((item) =>
          item.itemType === "CATALOG"
            ? {
                itemType: "CATALOG" as const,
                productId: item.productId,
                quantity: item.quantity,
                variantId: item.variantId ?? null,
                toppingIds: item.toppings.map((t) => t.id),
                notes: item.notes ?? null,
              }
            : {
                itemType: "CUSTOM_CAKE" as const,
                quantity: item.quantity,
                sizeId: item.cakeConfig.sizeId,
                spongeId: item.cakeConfig.spongeId,
                fillingIds: item.cakeConfig.fillingIds,
                frostingId: item.cakeConfig.frostingId,
                dedication: item.cakeConfig.dedication,
                decorationNotes: item.cakeConfig.decorationNotes,
                referenceImageUrl: item.cakeConfig.referenceImageUrl,
              }
        ),
      };

      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = (await res.json()) as OrderResponse & { error?: string };
      if (!res.ok) {
        throw new Error(data.error || "No se pudo registrar tu solicitud.");
      }

      setConfirmation(data);
      clearCart();
      window.scrollTo({ top: 0, behavior: "smooth" });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Ocurrió un error inesperado."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleCopyCode = async () => {
    if (!confirmation) return;
    try {
      await navigator.clipboard.writeText(confirmation.order.code);
      setCopiedCode(true);
      setTimeout(() => setCopiedCode(false), 2000);
    } catch {
      // Ignore clipboard failure
    }
  };

  return (
    <>
      <Navbar />
      <main className="flex-1 py-12 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {confirmation ? (
            <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-brand-lilac/60 shadow-soft p-7 sm:p-10 space-y-6 text-center">
              <div className="w-16 h-16 mx-auto rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center">
                <CheckCircle2 aria-hidden="true" className="w-9 h-9" />
              </div>

              <div className="space-y-2">
                <span className="text-xs font-bold uppercase tracking-widest text-brand-purple">
                  Solicitud recibida
                </span>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-plum">
                  ¡Tu encargo fue enviado a Debbie!
                </h1>
                <p className="text-sm text-brand-muted leading-relaxed">
                  Tu pedido está en estado{" "}
                  <strong className="text-brand-plum">
                    Pendiente de revisión
                  </strong>
                  . No realizamos cobros automáticos en esta web.
                </p>
              </div>

              <div className="bg-brand-cream rounded-2xl border border-brand-lilac/60 p-5 space-y-3">
                <p className="text-xs font-semibold uppercase tracking-wider text-brand-muted">
                  Código único de seguimiento
                </p>
                <div className="flex items-center justify-center gap-3">
                  <span className="font-display text-3xl font-bold text-brand-plum tracking-wide tabular-nums">
                    {confirmation.order.code}
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    aria-label="Copiar código de pedido"
                    className="min-h-[44px] px-3.5 rounded-full bg-white border border-brand-purple/40 text-brand-plum text-xs font-semibold hover:bg-brand-lilac-soft inline-flex items-center gap-1.5 transition-colors"
                  >
                    {copiedCode ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700" />
                        Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        Copiar
                      </>
                    )}
                  </button>
                </div>

                <div className="pt-3 border-t border-brand-lilac/40 grid grid-cols-2 gap-3 text-sm text-left">
                  <div>
                    <span className="text-xs text-brand-muted block">
                      Fecha de entrega
                    </span>
                    <strong className="text-brand-plum">
                      {confirmation.order.deliveryDate}
                    </strong>
                    <span className="text-xs text-brand-muted block">
                      {confirmation.order.deliveryTimeSlot}
                    </span>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-brand-muted block">
                      Total estimado
                    </span>
                    <strong className="text-lg text-brand-plum tabular-nums">
                      {formatUSD(confirmation.order.totalEstimated)}
                    </strong>
                  </div>
                </div>
              </div>

              {confirmation.order.requiresDeposit && (
                <p className="text-xs sm:text-sm text-brand-plum bg-brand-lilac-soft/75 border border-brand-lilac rounded-2xl p-4 leading-relaxed">
                  Al aceptar tu pedido, Debbie te enviará por WhatsApp los datos
                  bancarios para transferir el{" "}
                  <strong className="tabular-nums">
                    50% de anticipo ({formatUSD(confirmation.order.depositAmount)})
                  </strong>{" "}
                  y confirmar la preparación.
                </p>
              )}

              <div className="flex flex-col sm:flex-row gap-3 pt-2">
                <a
                  href={confirmation.whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 min-h-[48px] px-6 rounded-full bg-brand-purple text-white text-sm font-semibold hover:bg-brand-plum inline-flex items-center justify-center gap-2 transition-colors shadow-sm"
                >
                  <MessageCircle aria-hidden="true" className="w-4 h-4" />
                  Enviar detalle por WhatsApp
                </a>
                <Link
                  href={`/seguimiento?code=${encodeURIComponent(
                    confirmation.order.code
                  )}`}
                  className="flex-1 min-h-[48px] px-6 rounded-full bg-white border border-brand-purple/40 text-brand-plum text-sm font-semibold hover:bg-brand-lilac-soft inline-flex items-center justify-center gap-2 transition-colors"
                >
                  <Search aria-hidden="true" className="w-4 h-4" />
                  Ver estado del pedido
                </Link>
              </div>
            </div>
          ) : items.length === 0 ? (
            <div className="max-w-xl mx-auto bg-white rounded-3xl border border-brand-lilac/50 p-10 text-center space-y-5 shadow-card">
              <div className="w-14 h-14 mx-auto rounded-full bg-brand-lilac-soft text-brand-purple flex items-center justify-center">
                <ShoppingBag aria-hidden="true" className="w-6 h-6" />
              </div>
              <h1 className="font-display text-3xl font-bold text-brand-plum">
                Tu caja de encargo está vacía
              </h1>
              <p className="text-sm text-brand-muted">
                Agrega postres de temporada o arma un pastel personalizado antes
                de completar los datos de entrega.
              </p>
              <Link
                href="/#catalogo"
                className="min-h-[48px] px-7 rounded-full bg-brand-purple text-white text-sm font-semibold hover:bg-brand-plum inline-flex items-center gap-2 transition-colors"
              >
                <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                Volver al catálogo
              </Link>
            </div>
          ) : (
            <div className="space-y-8">
              <div className="space-y-2">
                <Link
                  href="/#catalogo"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-purple hover:text-brand-plum min-h-[44px]"
                >
                  <ArrowLeft aria-hidden="true" className="w-4 h-4" />
                  Seguir agregando postres
                </Link>
                <h1 className="font-display text-3xl sm:text-4xl font-bold text-brand-plum">
                  Finalizar solicitud de encargo
                </h1>
                <p className="text-sm text-brand-muted max-w-2xl">
                  {settings.orderNoticeText}
                </p>
              </div>

              <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
              >
                <div className="lg:col-span-7 space-y-6">
                  {error && (
                    <div
                      role="alert"
                      className="rounded-2xl bg-rose-50 border border-rose-200 px-4 py-3.5 text-sm text-rose-800 flex items-start gap-2.5"
                    >
                      <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* 1. Datos de contacto */}
                  <section className="bg-white rounded-3xl border border-brand-lilac/60 p-6 sm:p-7 space-y-4 shadow-card">
                    <h2 className="font-display text-2xl font-bold text-brand-plum">
                      1. Tus datos de contacto
                    </h2>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2">
                        <label
                          htmlFor="customer-name"
                          className="block text-sm font-semibold text-brand-plum mb-1.5"
                        >
                          Nombre completo *
                        </label>
                        <input
                          id="customer-name"
                          type="text"
                          required
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                          placeholder="Ej. María José Martínez"
                          className="w-full min-h-[44px] rounded-xl border border-brand-purple/50 bg-brand-cream/40 px-3.5 text-sm text-brand-ink placeholder:text-brand-muted"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="customer-phone"
                          className="block text-sm font-semibold text-brand-plum mb-1.5"
                        >
                          Teléfono / WhatsApp *
                        </label>
                        <input
                          id="customer-phone"
                          type="tel"
                          required
                          value={customerPhone}
                          onChange={(e) => setCustomerPhone(e.target.value)}
                          placeholder="Ej. 7890-1234"
                          className="w-full min-h-[44px] rounded-xl border border-brand-purple/50 bg-brand-cream/40 px-3.5 text-sm text-brand-ink placeholder:text-brand-muted"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="customer-email"
                          className="block text-sm font-semibold text-brand-plum mb-1.5"
                        >
                          Correo electrónico (opcional, para avisos de estado)
                        </label>
                        <input
                          id="customer-email"
                          type="email"
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="tu@correo.com"
                          className="w-full min-h-[44px] rounded-xl border border-brand-purple/50 bg-brand-cream/40 px-3.5 text-sm text-brand-ink placeholder:text-brand-muted"
                        />
                      </div>
                    </div>
                  </section>

                  {/* 2. Entrega */}
                  <section className="bg-white rounded-3xl border border-brand-lilac/60 p-6 sm:p-7 space-y-5 shadow-card">
                    <h2 className="font-display text-2xl font-bold text-brand-plum">
                      2. Entrega a domicilio
                    </h2>

                    <div
                      className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                      role="group"
                      aria-label="Zona de entrega"
                    >
                      <button
                        type="button"
                        aria-pressed={deliveryZone === "AMSS"}
                        onClick={() => setDeliveryZone("AMSS")}
                        className={`p-4 rounded-2xl border text-left transition-all min-h-[76px] ${
                          deliveryZone === "AMSS"
                            ? "bg-brand-lilac-soft/75 border-brand-purple ring-1 ring-brand-purple"
                            : "bg-brand-cream/40 border-brand-purple/40 hover:border-brand-purple"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-brand-plum text-sm">
                            Área Metropolitana (AMSS)
                          </span>
                          <span className="font-bold text-emerald-800 text-sm">
                            Gratis
                          </span>
                        </div>
                        <p className="text-xs text-brand-muted mt-1">
                          San Salvador, Santa Tecla, Antiguo Cuscatlán y más.
                        </p>
                      </button>

                      <button
                        type="button"
                        aria-pressed={deliveryZone === "OUTSIDE_AMSS"}
                        onClick={() => setDeliveryZone("OUTSIDE_AMSS")}
                        className={`p-4 rounded-2xl border text-left transition-all min-h-[76px] ${
                          deliveryZone === "OUTSIDE_AMSS"
                            ? "bg-brand-lilac-soft/75 border-brand-purple ring-1 ring-brand-purple"
                            : "bg-brand-cream/40 border-brand-purple/40 hover:border-brand-purple"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-brand-plum text-sm">
                            Fuera del AMSS
                          </span>
                          <span className="font-bold text-brand-purple text-sm tabular-nums">
                            +{formatUSD(settings.outsideAmssShippingFee)}
                          </span>
                        </div>
                        <p className="text-xs text-brand-muted mt-1">
                          Zonas aledañas y municipios cercanos.
                        </p>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {deliveryZone === "AMSS" ? (
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="municipality-amss"
                            className="block text-sm font-semibold text-brand-plum mb-1.5"
                          >
                            Municipio del AMSS *
                          </label>
                          <select
                            id="municipality-amss"
                            value={municipality}
                            onChange={(e) => setMunicipality(e.target.value)}
                            className="w-full min-h-[44px] rounded-xl border border-brand-purple/50 bg-brand-cream/40 px-3.5 text-sm text-brand-ink"
                          >
                            {AMSS_MUNICIPALITIES.map((mun) => (
                              <option key={mun} value={mun}>
                                {mun}
                              </option>
                            ))}
                          </select>
                        </div>
                      ) : (
                        <div className="sm:col-span-2">
                          <label
                            htmlFor="outside-city"
                            className="block text-sm font-semibold text-brand-plum mb-1.5"
                          >
                            Municipio / Ciudad *
                          </label>
                          <input
                            id="outside-city"
                            type="text"
                            required
                            value={outsideCity}
                            onChange={(e) => setOutsideCity(e.target.value)}
                            placeholder="Ej. Lourdes Colón, Zaragoza, Santa Ana..."
                            className="w-full min-h-[44px] rounded-xl border border-brand-purple/50 bg-brand-cream/40 px-3.5 text-sm text-brand-ink placeholder:text-brand-muted"
                          />
                        </div>
                      )}

                      <div>
                        <label
                          htmlFor="delivery-address"
                          className="block text-sm font-semibold text-brand-plum mb-1.5"
                        >
                          Dirección exacta *
                        </label>
                        <input
                          id="delivery-address"
                          type="text"
                          required
                          value={deliveryAddress}
                          onChange={(e) => setDeliveryAddress(e.target.value)}
                          placeholder="Colonia, calle y # de casa"
                          className="w-full min-h-[44px] rounded-xl border border-brand-purple/50 bg-brand-cream/40 px-3.5 text-sm text-brand-ink placeholder:text-brand-muted"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="delivery-reference"
                          className="block text-sm font-semibold text-brand-plum mb-1.5"
                        >
                          Punto de referencia (opcional)
                        </label>
                        <input
                          id="delivery-reference"
                          type="text"
                          value={deliveryReference}
                          onChange={(e) => setDeliveryReference(e.target.value)}
                          placeholder="Portón negro, frente al parque..."
                          className="w-full min-h-[44px] rounded-xl border border-brand-purple/50 bg-brand-cream/40 px-3.5 text-sm text-brand-ink placeholder:text-brand-muted"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="delivery-date"
                          className="block text-sm font-semibold text-brand-plum mb-1.5"
                        >
                          Fecha de entrega (mín. {settings.minLeadTimeHours} h) *
                        </label>
                        <input
                          id="delivery-date"
                          type="date"
                          required
                          min={minDateStr}
                          value={deliveryDate}
                          aria-invalid={isDateBlocked}
                          aria-describedby={
                            isDateBlocked ? "blocked-date-error" : undefined
                          }
                          onChange={(e) => setDeliveryDate(e.target.value)}
                          className="w-full min-h-[44px] rounded-xl border border-brand-purple/50 bg-brand-cream/40 px-3.5 text-sm text-brand-ink"
                        />
                        {isDateBlocked && (
                          <p
                            id="blocked-date-error"
                            className="text-xs font-semibold text-rose-700 mt-1"
                          >
                            Esta fecha está bloqueada en la agenda. Elige otra.
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="delivery-slot"
                          className="block text-sm font-semibold text-brand-plum mb-1.5"
                        >
                          Franja horaria *
                        </label>
                        <select
                          id="delivery-slot"
                          value={deliveryTimeSlot}
                          onChange={(e) => setDeliveryTimeSlot(e.target.value)}
                          className="w-full min-h-[44px] rounded-xl border border-brand-purple/50 bg-brand-cream/40 px-3.5 text-sm text-brand-ink"
                        >
                          {DELIVERY_TIME_SLOTS.map((slot) => (
                            <option key={slot} value={slot}>
                              {slot}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div className="sm:col-span-2">
                        <label
                          htmlFor="customer-notes"
                          className="block text-sm font-semibold text-brand-plum mb-1.5"
                        >
                          Notas generales del encargo (opcional)
                        </label>
                        <textarea
                          id="customer-notes"
                          rows={2}
                          value={customerNotes}
                          onChange={(e) => setCustomerNotes(e.target.value)}
                          placeholder="¿Algo más que Debbie deba saber sobre la entrega o presentación?"
                          className="w-full rounded-xl border border-brand-purple/50 bg-brand-cream/40 px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-muted"
                        />
                      </div>
                    </div>
                  </section>
                </div>

                {/* Resumen lateral */}
                <aside className="lg:col-span-5 bg-white rounded-3xl border border-brand-lilac/60 p-6 sm:p-7 shadow-soft space-y-5 sticky top-24">
                  <h2 className="font-display text-2xl font-bold text-brand-plum">
                    Resumen del pedido
                  </h2>

                  <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                    {items.map((item) => (
                      <div
                        key={item.cartItemId}
                        className="flex items-start justify-between gap-3 text-sm pb-3 border-b border-brand-lilac/30 last:border-b-0"
                      >
                        <div className="min-w-0">
                          <p className="font-semibold text-brand-plum">
                            {item.quantity}× {item.name}
                          </p>
                          {item.itemType === "CATALOG" ? (
                            <div className="text-xs text-brand-muted space-y-0.5">
                              {item.variantLabel && <p>{item.variantLabel}</p>}
                              {item.toppings.length > 0 && (
                                <p>
                                  Toppings:{" "}
                                  {item.toppings.map((t) => t.label).join(", ")}
                                </p>
                              )}
                            </div>
                          ) : (
                            <p className="text-xs text-brand-muted">
                              {item.cakeConfig.spongeName} ·{" "}
                              {item.cakeConfig.fillingNames.join(" + ")} ·{" "}
                              {item.cakeConfig.frostingName}
                            </p>
                          )}
                        </div>
                        <span className="font-bold text-brand-plum tabular-nums shrink-0">
                          {formatUSD(item.unitPrice * item.quantity)}
                        </span>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-2 text-sm pt-2 border-t border-brand-lilac/50">
                    <div className="flex justify-between">
                      <span className="text-brand-muted">Subtotal estimado</span>
                      <span className="font-semibold text-brand-plum tabular-nums">
                        {formatUSD(subtotalEstimated)}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-brand-muted inline-flex items-center gap-1">
                        <MapPin aria-hidden="true" className="w-3.5 h-3.5" />
                        Envío ({deliveryZone === "AMSS" ? "AMSS" : "Fuera AMSS"})
                      </span>
                      <span className="font-semibold text-brand-plum tabular-nums">
                        {shippingFee === 0 ? "Gratis" : formatUSD(shippingFee)}
                      </span>
                    </div>
                    <div className="flex justify-between text-base pt-2 border-t border-brand-lilac/40">
                      <span className="font-bold text-brand-plum">
                        Total estimado
                      </span>
                      <span className="font-bold text-xl text-brand-plum tabular-nums">
                        {formatUSD(totalEstimated)}
                      </span>
                    </div>
                  </div>

                  {requiresDeposit && (
                    <div className="rounded-2xl bg-brand-lilac-soft/75 border border-brand-lilac p-4 text-xs text-brand-plum space-y-1">
                      <p className="font-bold">
                        Requiere 50% de anticipo al ser aceptado
                      </p>
                      <p>
                        Monto estimado:{" "}
                        <strong className="tabular-nums">
                          {formatUSD(depositAmount)}
                        </strong>{" "}
                        por transferencia bancaria al aprobar tu pedido.
                      </p>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={submitting || isDateBlocked}
                    className="w-full min-h-[50px] px-6 rounded-full bg-brand-purple text-white text-sm font-semibold shadow-sm hover:bg-brand-plum active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed inline-flex items-center justify-center gap-2 transition-all"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        Enviando solicitud...
                      </>
                    ) : (
                      "Enviar solicitud de encargo"
                    )}
                  </button>
                </aside>
              </form>
            </div>
          )}
        </div>
      </main>
      <Footer whatsappPhone={settings.whatsappPhone} />
      <CartDrawer largeOrderThreshold={settings.largeOrderThreshold} />
    </>
  );
}
