"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import { formatUSD } from "@/lib/constants";

export function CartDrawer({
  largeOrderThreshold = 40,
}: {
  largeOrderThreshold?: number;
}) {
  const {
    items,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeItem,
    subtotalEstimated,
    hasCustomCake,
    hasQuoteItems,
  } = useCart();

  if (!isDrawerOpen) return null;

  const requiresDeposit =
    hasCustomCake || hasQuoteItems || subtotalEstimated >= largeOrderThreshold;
  const estimatedDeposit = Math.round(subtotalEstimated * 0.5 * 100) / 100;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end"
      role="dialog"
      aria-modal="true"
      aria-label="Resumen de tu encargo"
    >
      <div
        className="fixed inset-0 bg-brand-ink/40 backdrop-blur-[2px]"
        onClick={closeDrawer}
      />

      <aside className="relative w-full max-w-md bg-brand-cream h-full shadow-2xl border-l border-brand-lilac/50 flex flex-col z-10">
        <div className="px-6 py-5 border-b border-brand-lilac/40 flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-brand-purple" />
            <h2 className="font-display text-xl font-bold text-brand-plum">
              Tu Encargo
            </h2>
          </div>
          <button
            type="button"
            onClick={closeDrawer}
            aria-label="Cerrar panel de encargo"
            className="w-11 h-11 inline-flex items-center justify-center rounded-full text-brand-plum hover:bg-brand-lilac-soft transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-4">
          {items.length === 0 ? (
            <div className="text-center py-14 px-4 bg-white rounded-2xl border border-brand-lilac/40">
              <div className="w-14 h-14 mx-auto mb-4 rounded-full bg-brand-lilac-soft flex items-center justify-center text-brand-purple">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="font-display text-lg font-semibold text-brand-plum mb-2">
                Tu caja de encargo está vacía
              </p>
              <p className="text-sm text-brand-muted mb-6 leading-relaxed">
                Elige nuestros postres recién horneados o arma un pastel
                personalizado paso a paso.
              </p>
              <button
                type="button"
                onClick={closeDrawer}
                className="min-h-[44px] px-6 rounded-full bg-brand-purple text-white text-sm font-semibold hover:bg-brand-plum transition-colors"
              >
                Explorar catálogo
              </button>
            </div>
          ) : (
            items.map((item) => (
              <div
                key={item.cartItemId}
                className="bg-white rounded-2xl p-4 border border-brand-lilac/40 shadow-card flex gap-3.5"
              >
                <img
                  src={item.imageUrl}
                  alt={item.name}
                  className="w-20 h-20 rounded-xl object-cover shrink-0 border border-brand-lilac/30"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-semibold text-brand-plum text-sm leading-snug">
                      {item.name}
                    </h3>
                    <button
                      type="button"
                      onClick={() => removeItem(item.cartItemId)}
                      aria-label={`Eliminar ${item.name}`}
                      className="min-w-[36px] min-h-[36px] inline-flex items-center justify-center rounded-lg text-brand-muted hover:text-rose-700 hover:bg-rose-50 transition-colors"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  {item.itemType === "CATALOG" ? (
                    <div className="mt-1 space-y-1 text-xs text-brand-muted">
                      {item.variantLabel && (
                        <p className="font-medium text-brand-ink">
                          {item.variantLabel}
                        </p>
                      )}
                      {item.toppings.length > 0 && (
                        <p>
                          Toppings:{" "}
                          {item.toppings.map((t) => t.label).join(", ")}
                        </p>
                      )}
                      {item.notes && (
                        <p className="italic">Nota: {item.notes}</p>
                      )}
                    </div>
                  ) : (
                    <div className="mt-1 space-y-1 text-xs text-brand-muted">
                      <p>
                        {item.cakeConfig.spongeName} ·{" "}
                        {item.cakeConfig.fillingNames.join(" + ")}
                      </p>
                      <p>Cobertura: {item.cakeConfig.frostingName}</p>
                      {item.cakeConfig.dedication && (
                        <p className="italic">
                          &ldquo;{item.cakeConfig.dedication}&rdquo;
                        </p>
                      )}
                    </div>
                  )}

                  <div className="mt-3 flex items-center justify-between gap-2">
                    <div className="inline-flex items-center border border-brand-lilac/60 rounded-full bg-brand-cream">
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.cartItemId, item.quantity - 1)
                        }
                        aria-label={`Disminuir cantidad de ${item.name}`}
                        className="w-11 h-11 inline-flex items-center justify-center rounded-full text-brand-plum hover:bg-brand-lilac-soft transition-colors"
                      >
                        <Minus className="w-3.5 h-3.5" />
                      </button>
                      <span className="px-2 text-xs font-bold text-brand-plum tabular-nums">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          updateQuantity(item.cartItemId, item.quantity + 1)
                        }
                        aria-label={`Aumentar cantidad de ${item.name}`}
                        className="w-11 h-11 inline-flex items-center justify-center rounded-full text-brand-plum hover:bg-brand-lilac-soft transition-colors"
                      >
                        <Plus className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="text-right">
                      <p className="text-sm font-bold text-brand-plum tabular-nums">
                        {formatUSD(item.unitPrice * item.quantity)}
                      </p>
                      {item.isQuoteOnly && (
                        <span className="text-xs font-medium text-amber-800">
                          Estimado (a cotizar)
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {items.length > 0 && (
          <div className="p-6 bg-white border-t border-brand-lilac/40 space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-brand-muted">Subtotal estimado</span>
                <span className="font-bold text-lg text-brand-plum tabular-nums">
                  {formatUSD(subtotalEstimated)}
                </span>
              </div>
              <p className="text-xs text-brand-muted">
                Envío gratis en el AMSS · +$3.00 fuera del AMSS.
              </p>
              {requiresDeposit && (
                <p className="text-xs font-medium text-brand-plum bg-brand-lilac-soft/70 px-3 py-2 rounded-xl border border-brand-lilac/40">
                  Este encargo requerirá 50% de anticipo por transferencia (aprox.{" "}
                  <strong className="tabular-nums">
                    {formatUSD(estimatedDeposit)}
                  </strong>
                  ) cuando Debbie lo acepte.
                </p>
              )}
            </div>

            <Link
              href="/encargo"
              onClick={closeDrawer}
              className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-full bg-brand-purple text-white text-sm font-semibold shadow-sm hover:bg-brand-plum active:scale-[0.98] transition-all"
            >
              Continuar con el encargo
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        )}
      </aside>
    </div>
  );
}
