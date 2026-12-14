"use client";

import React, { useEffect, useMemo, useState } from "react";
import { Check, Minus, Plus, X } from "lucide-react";
import {
  formatUSD,
  type ProductDTO,
  type ProductTopping,
} from "@/lib/constants";
import { useCart } from "@/context/CartContext";

interface ProductModalProps {
  product: ProductDTO;
  onClose: () => void;
}

export function ProductModal({ product, onClose }: ProductModalProps) {
  const { addCatalogItem } = useCart();

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  const defaultVariant = useMemo(
    () =>
      product.variants.find((v) => v.isDefault) ?? product.variants[0] ?? null,
    [product.variants]
  );

  const [selectedVariantId, setSelectedVariantId] = useState<string | null>(
    defaultVariant?.id ?? null
  );
  const [selectedToppings, setSelectedToppings] = useState<ProductTopping[]>(
    []
  );
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");

  const activeVariant =
    product.variants.find((v) => v.id === selectedVariantId) ?? null;

  const baseUnitPrice = activeVariant ? activeVariant.price : product.basePrice;
  const toppingsDelta = selectedToppings.reduce(
    (sum, t) => sum + t.priceDelta,
    0
  );
  const unitPrice = Math.round((baseUnitPrice + toppingsDelta) * 100) / 100;
  const lineTotal = Math.round(unitPrice * quantity * 100) / 100;

  const toggleTopping = (topping: ProductTopping) => {
    setSelectedToppings((prev) => {
      const exists = prev.some((t) => t.id === topping.id);
      if (exists) return prev.filter((t) => t.id !== topping.id);
      return [...prev, topping];
    });
  };

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    addCatalogItem({
      itemType: "CATALOG",
      productId: product.id,
      name: product.name,
      imageUrl: product.imageUrl,
      quantity,
      unitPrice,
      isQuoteOnly: product.isQuoteOnly,
      variantId: activeVariant?.id ?? null,
      variantLabel: activeVariant?.label ?? null,
      toppings: selectedToppings,
      notes: notes.trim() || undefined,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-product-title"
    >
      <div
        className="fixed inset-0 bg-brand-ink/50 backdrop-blur-[2px]"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-3xl bg-brand-cream rounded-3xl shadow-2xl border border-brand-lilac/60 overflow-hidden max-h-[90vh] grid grid-cols-1 md:grid-cols-12">
        <div className="relative h-52 md:h-full md:col-span-5 bg-white">
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
          />
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar detalle del producto"
            className="md:hidden absolute top-3 right-3 w-11 h-11 rounded-full bg-white/95 text-brand-plum shadow-md inline-flex items-center justify-center hover:bg-brand-lilac-soft transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form
          onSubmit={handleAdd}
          className="md:col-span-7 p-6 sm:p-7 overflow-y-auto space-y-5 max-h-[65vh] md:max-h-[90vh]"
        >
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-brand-purple">
                {product.category}
              </span>
              <h3
                id="modal-product-title"
                className="font-display text-2xl sm:text-3xl font-bold text-brand-plum mt-0.5"
              >
                {product.name}
              </h3>
            </div>
            <div className="flex items-start gap-2">
              <div className="text-right">
                <span className="font-bold text-2xl text-brand-plum tabular-nums">
                  {formatUSD(unitPrice)}
                </span>
                {product.isQuoteOnly && (
                  <p className="text-xs font-semibold text-amber-800">
                    Estimado · a cotizar
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar detalle del producto"
                className="hidden md:inline-flex w-11 h-11 rounded-full bg-white text-brand-plum border border-brand-purple/25 items-center justify-center hover:bg-brand-lilac-soft transition-colors shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <p className="text-sm text-brand-muted leading-relaxed">
            {product.description}
          </p>

          {product.variants.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-brand-plum">
                Presentación
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {product.variants.map((variant) => {
                  const selected = variant.id === selectedVariantId;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => setSelectedVariantId(variant.id)}
                      className={`min-h-[46px] px-3.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                        selected
                          ? "bg-brand-purple text-white border-brand-purple shadow-sm"
                          : "bg-white text-brand-plum border-brand-purple/40 hover:border-brand-purple"
                      }`}
                    >
                      <span className="text-sm font-medium">
                        {variant.label}
                      </span>
                      <span className="text-sm font-bold tabular-nums shrink-0">
                        {formatUSD(variant.price)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {product.toppings.length > 0 && (
            <div className="space-y-2">
              <p className="text-sm font-semibold text-brand-plum">
                Toppings (opcional)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {product.toppings.map((topping) => {
                  const checked = selectedToppings.some(
                    (t) => t.id === topping.id
                  );
                  return (
                    <button
                      key={topping.id}
                      type="button"
                      aria-pressed={checked}
                      onClick={() => toggleTopping(topping)}
                      className={`min-h-[44px] px-3.5 py-2 rounded-xl border text-left flex items-center justify-between gap-2 transition-all ${
                        checked
                          ? "bg-brand-lilac-soft border-brand-purple text-brand-plum"
                          : "bg-white border-brand-purple/40 text-brand-ink hover:border-brand-purple"
                      }`}
                    >
                      <span className="inline-flex items-center gap-2 text-sm font-medium">
                        <span
                          className={`w-4 h-4 rounded flex items-center justify-center border-2 ${
                            checked
                              ? "bg-brand-purple border-brand-purple text-white"
                              : "border-brand-purple/50"
                          }`}
                        >
                          {checked && <Check className="w-3 h-3" />}
                        </span>
                        {topping.label}
                      </span>
                      <span className="text-xs font-bold tabular-nums text-brand-purple">
                        {topping.priceDelta > 0
                          ? `+${formatUSD(topping.priceDelta)}`
                          : "Incluido"}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {product.allowsNotes && (
            <div className="space-y-1.5">
              <label
                htmlFor="product-notes"
                className="block text-sm font-semibold text-brand-plum"
              >
                Notas (opcional)
              </label>
              <textarea
                id="product-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                maxLength={400}
                placeholder={
                  product.isQuoteOnly
                    ? "Indica colores, temática o sabor deseado para cotizar..."
                    : "Ej. Sin nueces, dedicatoria breve o preferencia..."
                }
                className="w-full rounded-xl border border-brand-purple/50 bg-white px-3.5 py-2 text-sm text-brand-ink placeholder:text-brand-muted"
              />
            </div>
          )}

          <div className="pt-3 border-t border-brand-lilac/50 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="inline-flex items-center justify-between sm:justify-start gap-2 bg-white border border-brand-purple/40 rounded-full px-1.5 py-1">
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                aria-label="Disminuir cantidad"
                className="w-11 h-11 rounded-full inline-flex items-center justify-center text-brand-plum hover:bg-brand-lilac-soft transition-colors"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="min-w-[32px] text-center font-bold text-brand-plum tabular-nums">
                {quantity}
              </span>
              <button
                type="button"
                onClick={() => setQuantity((q) => Math.min(100, q + 1))}
                aria-label="Aumentar cantidad"
                className="w-11 h-11 rounded-full inline-flex items-center justify-center text-brand-plum hover:bg-brand-lilac-soft transition-colors"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="submit"
              className="flex-1 min-h-[48px] px-6 rounded-full bg-brand-purple text-white text-sm font-semibold shadow-sm hover:bg-brand-plum active:scale-[0.98] transition-all inline-flex items-center justify-center gap-2"
            >
              <span>Agregar al encargo</span>
              <span className="tabular-nums font-bold">
                · {formatUSD(lineTotal)}
              </span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
