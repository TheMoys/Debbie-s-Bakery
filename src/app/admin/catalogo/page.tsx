"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Edit3,
  ImagePlus,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  PRODUCT_CATEGORIES,
  formatUSD,
  type ProductDTO,
  type ProductTopping,
  type ProductVariant,
} from "@/lib/constants";

function emptyProductDraft(): Omit<ProductDTO, "id"> {
  return {
    slug: "",
    name: "",
    category: "Roles y Panadería",
    description: "",
    basePrice: 10,
    isQuoteOnly: false,
    imageUrl: "/images/products/pie-manzana.jpg",
    isSeasonal: true,
    isAvailable: true,
    sortOrder: 10,
    allowsNotes: true,
    variants: [],
    toppings: [],
  };
}

export default function AdminCatalogPage() {
  const [products, setProducts] = useState<ProductDTO[]>([]);
  const [loading, setLoading] = useState(true);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [draft, setDraft] = useState<Omit<ProductDTO, "id">>(
    emptyProductDraft()
  );
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadProducts = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/products");
      if (res.ok) {
        const data = (await res.json()) as { products: ProductDTO[] };
        setProducts(data.products);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  const openCreate = () => {
    setEditingId(null);
    setDraft(emptyProductDraft());
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (p: ProductDTO) => {
    setEditingId(p.id);
    setDraft({
      slug: p.slug,
      name: p.name,
      category: p.category,
      description: p.description,
      basePrice: p.basePrice,
      isQuoteOnly: p.isQuoteOnly,
      imageUrl: p.imageUrl,
      isSeasonal: p.isSeasonal,
      isAvailable: p.isAvailable,
      sortOrder: p.sortOrder,
      allowsNotes: p.allowsNotes,
      variants: p.variants,
      toppings: p.toppings,
    });
    setError(null);
    setModalOpen(true);
  };

  const quickToggle = async (
    p: ProductDTO,
    field: "isAvailable" | "isSeasonal"
  ) => {
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !p[field] }),
    });
    if (res.ok) {
      const data = (await res.json()) as { product: ProductDTO };
      setProducts((prev) =>
        prev.map((item) => (item.id === p.id ? data.product : item))
      );
    }
  };

  const handleDelete = async (p: ProductDTO) => {
    if (!confirm(`¿Eliminar "${p.name}" del catálogo?`)) return;
    const res = await fetch(`/api/admin/products/${p.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setProducts((prev) => prev.filter((item) => item.id !== p.id));
    }
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "Error al subir foto.");
      }
      setDraft((prev) => ({ ...prev, imageUrl: data.url! }));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al subir foto.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      const slugValue =
        draft.slug.trim() ||
        draft.name
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, "");

      const payload = { ...draft, slug: slugValue };
      const url = editingId
        ? `/api/admin/products/${editingId}`
        : "/api/admin/products";
      const method = editingId ? "PATCH" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = (await res.json()) as {
        product?: ProductDTO;
        error?: string;
      };
      if (!res.ok || !data.product) {
        throw new Error(data.error || "No se pudo guardar el producto.");
      }

      if (editingId) {
        setProducts((prev) =>
          prev.map((item) => (item.id === editingId ? data.product! : item))
        );
      } else {
        setProducts((prev) => [...prev, data.product!]);
      }
      setModalOpen(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error al guardar.");
    } finally {
      setSaving(false);
    }
  };

  const addVariant = () => {
    const newVar: ProductVariant = {
      id: `var-${Date.now()}`,
      label: "Nueva presentación",
      price: draft.basePrice,
    };
    setDraft((prev) => ({ ...prev, variants: [...prev.variants, newVar] }));
  };

  const addTopping = () => {
    const newTop: ProductTopping = {
      id: `top-${Date.now()}`,
      label: "Nuevo topping",
      priceDelta: 0,
      tier: "standard",
    };
    setDraft((prev) => ({ ...prev, toppings: [...prev.toppings, newTop] }));
  };

  return (
    <AdminShell
      title="Catálogo de Postres"
      subtitle="Edita precios, variantes, toppings, fotografías o marca postres de temporada como agotados."
    >
      <div className="flex justify-end">
        <button
          type="button"
          onClick={openCreate}
          className="min-h-[44px] px-5 rounded-full bg-brand-purple text-white text-sm font-semibold hover:bg-brand-plum inline-flex items-center gap-2 shadow-sm transition-colors"
        >
          <Plus className="w-4 h-4" />
          Nuevo postre
        </button>
      </div>

      {loading ? (
        <div className="bg-white rounded-3xl border border-brand-lilac/50 p-12 text-center text-brand-muted flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-brand-purple" />
          Cargando catálogo...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {products.map((p) => (
            <div
              key={p.id}
              className="bg-white rounded-2xl border border-brand-lilac/50 p-4 shadow-card flex gap-4"
            >
              <img
                src={p.imageUrl}
                alt={p.name}
                className={`w-24 h-24 rounded-xl object-cover shrink-0 border border-brand-lilac/40 ${
                  !p.isAvailable ? "opacity-50 grayscale" : ""
                }`}
              />

              <div className="flex-1 min-w-0 space-y-2">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-brand-purple">
                      {p.category}
                    </p>
                    <h2 className="font-display text-lg font-bold text-brand-plum leading-snug">
                      {p.name}
                    </h2>
                  </div>
                  <span className="font-bold text-brand-plum tabular-nums">
                    {formatUSD(p.basePrice)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => quickToggle(p, "isAvailable")}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                      p.isAvailable
                        ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                        : "bg-rose-50 text-rose-800 border-rose-200"
                    }`}
                  >
                    {p.isAvailable ? "Disponible" : "Agotado"}
                  </button>
                  <button
                    type="button"
                    onClick={() => quickToggle(p, "isSeasonal")}
                    className={`px-3 py-1 rounded-full text-xs font-semibold border transition-colors ${
                      p.isSeasonal
                        ? "bg-brand-lilac-soft text-brand-plum border-brand-lilac"
                        : "bg-brand-cream text-brand-muted border-brand-lilac/40"
                    }`}
                  >
                    {p.isSeasonal ? "De temporada" : "Permanente"}
                  </button>
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => openEdit(p)}
                    className="min-h-[36px] px-3 rounded-lg bg-brand-cream text-brand-plum text-xs font-semibold hover:bg-brand-lilac-soft inline-flex items-center gap-1.5"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Editar
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(p)}
                    className="min-h-[36px] px-3 rounded-lg text-rose-700 text-xs font-semibold hover:bg-rose-50 inline-flex items-center gap-1.5"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Eliminar
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {modalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div
            className="fixed inset-0 bg-brand-ink/50 backdrop-blur-[2px]"
            onClick={() => setModalOpen(false)}
          />
          <div className="relative z-10 w-full max-w-2xl bg-brand-cream rounded-3xl shadow-2xl border border-brand-lilac/60 max-h-[90vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-white border-b border-brand-lilac/40 flex items-center justify-between">
              <h2 className="font-display text-2xl font-bold text-brand-plum">
                {editingId ? "Editar postre" : "Nuevo postre"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-10 h-10 rounded-full hover:bg-brand-lilac-soft inline-flex items-center justify-center text-brand-plum"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              onSubmit={handleSave}
              className="p-6 overflow-y-auto space-y-4 flex-1"
            >
              {error && (
                <div className="rounded-xl bg-rose-50 border border-rose-200 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                  {error}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-brand-plum mb-1">
                    Nombre *
                  </label>
                  <input
                    type="text"
                    required
                    value={draft.name}
                    onChange={(e) =>
                      setDraft((prev) => ({ ...prev, name: e.target.value }))
                    }
                    className="w-full min-h-[42px] px-3 rounded-xl border border-brand-lilac/70 bg-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-plum mb-1">
                    Categoría *
                  </label>
                  <select
                    value={draft.category}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        category: e.target.value,
                      }))
                    }
                    className="w-full min-h-[42px] px-3 rounded-xl border border-brand-lilac/70 bg-white text-sm"
                  >
                    {PRODUCT_CATEGORIES.filter((c) => c !== "Todos").map(
                      (cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      )
                    )}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-plum mb-1">
                    Precio base (USD) *
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    required
                    value={draft.basePrice}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        basePrice: Number(e.target.value),
                      }))
                    }
                    className="w-full min-h-[42px] px-3 rounded-xl border border-brand-lilac/70 bg-white text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-brand-plum mb-1">
                    Orden de aparición
                  </label>
                  <input
                    type="number"
                    value={draft.sortOrder}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        sortOrder: Number(e.target.value),
                      }))
                    }
                    className="w-full min-h-[42px] px-3 rounded-xl border border-brand-lilac/70 bg-white text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-brand-plum mb-1">
                  Descripción *
                </label>
                <textarea
                  rows={2}
                  required
                  value={draft.description}
                  onChange={(e) =>
                    setDraft((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="w-full px-3 py-2 rounded-xl border border-brand-lilac/70 bg-white text-sm"
                />
              </div>

              <div className="space-y-2">
                <label className="block text-xs font-semibold text-brand-plum">
                  Fotografía del producto
                </label>
                <div className="flex items-center gap-3">
                  <img
                    src={draft.imageUrl}
                    alt="Preview"
                    className="w-16 h-16 rounded-xl object-cover border border-brand-lilac"
                  />
                  <input
                    type="text"
                    value={draft.imageUrl}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        imageUrl: e.target.value,
                      }))
                    }
                    className="flex-1 min-h-[42px] px-3 rounded-xl border border-brand-lilac/70 bg-white text-xs"
                  />
                  <label className="min-h-[42px] px-3.5 rounded-xl bg-brand-lilac-soft text-brand-plum text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer hover:bg-brand-purple hover:text-white transition-colors">
                    {uploading ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <ImagePlus className="w-4 h-4" />
                    )}
                    Subir
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      onChange={handleImageUpload}
                    />
                  </label>
                </div>
              </div>

              <div className="flex flex-wrap gap-4 text-xs font-semibold text-brand-plum">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.isAvailable}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        isAvailable: e.target.checked,
                      }))
                    }
                  />
                  Disponible
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.isSeasonal}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        isSeasonal: e.target.checked,
                      }))
                    }
                  />
                  De temporada
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.isQuoteOnly}
                    onChange={(e) =>
                      setDraft((prev) => ({
                        ...prev,
                        isQuoteOnly: e.target.checked,
                      }))
                    }
                  />
                  A cotización (activa anticipo 50%)
                </label>
              </div>

              {/* Variantes */}
              <div className="bg-white rounded-2xl border border-brand-lilac/50 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-brand-plum">
                    Presentaciones / Variantes ({draft.variants.length})
                  </span>
                  <button
                    type="button"
                    onClick={addVariant}
                    className="text-xs font-semibold text-brand-purple hover:underline"
                  >
                    + Agregar variante
                  </button>
                </div>
                {draft.variants.map((v, idx) => (
                  <div key={v.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={v.label}
                      onChange={(e) => {
                        const val = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          variants: prev.variants.map((item, i) =>
                            i === idx ? { ...item, label: val } : item
                          ),
                        }));
                      }}
                      placeholder="Etiqueta"
                      className="flex-1 min-h-[38px] px-2.5 rounded-lg border border-brand-lilac/60 text-xs"
                    />
                    <input
                      type="number"
                      step="0.01"
                      value={v.price}
                      onChange={(e) => {
                        const price = Number(e.target.value);
                        setDraft((prev) => ({
                          ...prev,
                          variants: prev.variants.map((item, i) =>
                            i === idx ? { ...item, price } : item
                          ),
                        }));
                      }}
                      className="w-24 min-h-[38px] px-2.5 rounded-lg border border-brand-lilac/60 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          variants: prev.variants.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-rose-700 p-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Toppings */}
              <div className="bg-white rounded-2xl border border-brand-lilac/50 p-4 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-brand-plum">
                    Toppings ({draft.toppings.length})
                  </span>
                  <button
                    type="button"
                    onClick={addTopping}
                    className="text-xs font-semibold text-brand-purple hover:underline"
                  >
                    + Agregar topping
                  </button>
                </div>
                {draft.toppings.map((t, idx) => (
                  <div key={t.id} className="flex items-center gap-2">
                    <input
                      type="text"
                      value={t.label}
                      onChange={(e) => {
                        const label = e.target.value;
                        setDraft((prev) => ({
                          ...prev,
                          toppings: prev.toppings.map((item, i) =>
                            i === idx ? { ...item, label } : item
                          ),
                        }));
                      }}
                      className="flex-1 min-h-[38px] px-2.5 rounded-lg border border-brand-lilac/60 text-xs"
                    />
                    <input
                      type="number"
                      step="0.01"
                      value={t.priceDelta}
                      onChange={(e) => {
                        const priceDelta = Number(e.target.value);
                        setDraft((prev) => ({
                          ...prev,
                          toppings: prev.toppings.map((item, i) =>
                            i === idx
                              ? {
                                  ...item,
                                  priceDelta,
                                  tier: priceDelta > 0 ? "premium" : "standard",
                                }
                              : item
                          ),
                        }));
                      }}
                      className="w-24 min-h-[38px] px-2.5 rounded-lg border border-brand-lilac/60 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((prev) => ({
                          ...prev,
                          toppings: prev.toppings.filter((_, i) => i !== idx),
                        }))
                      }
                      className="text-rose-700 p-2"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-2 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="min-h-[44px] px-5 rounded-full border border-brand-lilac text-brand-plum text-sm font-semibold"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="min-h-[44px] px-6 rounded-full bg-brand-purple text-white text-sm font-semibold hover:bg-brand-plum"
                >
                  {saving ? "Guardando..." : "Guardar postre"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </AdminShell>
  );
}
