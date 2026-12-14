"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
import { Loader2, Plus, Trash2 } from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  CAKE_GROUP_LABELS,
  formatUSD,
  type CakeOptionDTO,
  type CakeOptionGroup,
} from "@/lib/constants";

const GROUPS: CakeOptionGroup[] = ["SIZE", "SPONGE", "FILLING", "FROSTING"];

export default function AdminCakeOptionsPage() {
  const [options, setOptions] = useState<CakeOptionDTO[]>([]);
  const [activeGroup, setActiveGroup] = useState<CakeOptionGroup>("SIZE");
  const [loading, setLoading] = useState(true);

  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [priceDelta, setPriceDelta] = useState("0");
  const [servings, setServings] = useState("");
  const [saving, setSaving] = useState(false);

  const loadOptions = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/cake-options");
      if (res.ok) {
        const d = (await res.json()) as { cakeOptions: CakeOptionDTO[] };
        setOptions(d.cakeOptions);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadOptions();
  }, [loadOptions]);

  const groupOptions = useMemo(
    () => options.filter((o) => o.group === activeGroup),
    [options, activeGroup]
  );

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    try {
      const res = await fetch("/api/admin/cake-options", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          group: activeGroup,
          name: name.trim(),
          description: description.trim(),
          priceDelta: Number(priceDelta) || 0,
          servings: activeGroup === "SIZE" ? servings.trim() || null : null,
          isAvailable: true,
          sortOrder: groupOptions.length + 1,
        }),
      });
      if (res.ok) {
        const d = (await res.json()) as { cakeOption: CakeOptionDTO };
        setOptions((prev) => [...prev, d.cakeOption]);
        setName("");
        setDescription("");
        setPriceDelta("0");
        setServings("");
      }
    } finally {
      setSaving(false);
    }
  };

  const toggleAvailable = async (opt: CakeOptionDTO) => {
    const res = await fetch(`/api/admin/cake-options/${opt.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: !opt.isAvailable }),
    });
    if (res.ok) {
      const d = (await res.json()) as { cakeOption: CakeOptionDTO };
      setOptions((prev) =>
        prev.map((item) => (item.id === opt.id ? d.cakeOption : item))
      );
    }
  };

  const updatePrice = async (opt: CakeOptionDTO, nextPrice: number) => {
    const res = await fetch(`/api/admin/cake-options/${opt.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ priceDelta: nextPrice }),
    });
    if (res.ok) {
      const d = (await res.json()) as { cakeOption: CakeOptionDTO };
      setOptions((prev) =>
        prev.map((item) => (item.id === opt.id ? d.cakeOption : item))
      );
    }
  };

  const handleDelete = async (opt: CakeOptionDTO) => {
    if (!confirm(`¿Eliminar "${opt.name}"?`)) return;
    const res = await fetch(`/api/admin/cake-options/${opt.id}`, {
      method: "DELETE",
    });
    if (res.ok) {
      setOptions((prev) => prev.filter((item) => item.id !== opt.id));
    }
  };

  return (
    <AdminShell
      title="Constructor de Pasteles"
      subtitle="Administra tamaños, sabores de bizcocho, rellenos y coberturas disponibles para armar pasteles por capas."
    >
      <div className="flex flex-wrap gap-2">
        {GROUPS.map((g) => (
          <button
            key={g}
            type="button"
            onClick={() => setActiveGroup(g)}
            className={`min-h-[44px] px-5 rounded-full text-sm font-semibold transition-colors ${
              activeGroup === g
                ? "bg-brand-purple text-white shadow-sm"
                : "bg-white text-brand-plum border border-brand-lilac/60 hover:bg-brand-lilac-soft"
            }`}
          >
            {CAKE_GROUP_LABELS[g]}
          </button>
        ))}
      </div>

      <form
        onSubmit={handleCreate}
        className="bg-white rounded-3xl border border-brand-lilac/50 p-5 sm:p-6 shadow-card grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
      >
        <div className="sm:col-span-4">
          <label className="block text-xs font-semibold text-brand-plum mb-1">
            Nombre de opción ({CAKE_GROUP_LABELS[activeGroup]}) *
          </label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Ej. Pistacho artesanal"
            className="w-full min-h-[42px] px-3 rounded-xl border border-brand-lilac/70 bg-brand-cream/30 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-brand-plum mb-1">
            {activeGroup === "SIZE" ? "Precio base (USD)" : "Extra (USD)"}
          </label>
          <input
            type="number"
            step="0.01"
            min="0"
            value={priceDelta}
            onChange={(e) => setPriceDelta(e.target.value)}
            className="w-full min-h-[42px] px-3 rounded-xl border border-brand-lilac/70 bg-brand-cream/30 text-sm"
          />
        </div>

        {activeGroup === "SIZE" ? (
          <div className="sm:col-span-2">
            <label className="block text-xs font-semibold text-brand-plum mb-1">
              Porciones
            </label>
            <input
              type="text"
              value={servings}
              onChange={(e) => setServings(e.target.value)}
              placeholder="12-15 porciones"
              className="w-full min-h-[42px] px-3 rounded-xl border border-brand-lilac/70 bg-brand-cream/30 text-sm"
            />
          </div>
        ) : null}

        <div
          className={activeGroup === "SIZE" ? "sm:col-span-2" : "sm:col-span-4"}
        >
          <label className="block text-xs font-semibold text-brand-plum mb-1">
            Descripción corta
          </label>
          <input
            type="text"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Breve detalle"
            className="w-full min-h-[42px] px-3 rounded-xl border border-brand-lilac/70 bg-brand-cream/30 text-sm"
          />
        </div>

        <div className="sm:col-span-2">
          <button
            type="submit"
            disabled={saving}
            className="w-full min-h-[42px] px-4 rounded-full bg-brand-purple text-white text-xs font-semibold hover:bg-brand-plum inline-flex items-center justify-center gap-1.5"
          >
            <Plus className="w-4 h-4" />
            Agregar
          </button>
        </div>
      </form>

      {loading ? (
        <div className="bg-white rounded-3xl border border-brand-lilac/50 p-10 text-center text-brand-muted flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-brand-purple" />
          Cargando opciones...
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-brand-lilac/50 shadow-card divide-y divide-brand-lilac/30">
          {groupOptions.map((opt) => (
            <div
              key={opt.id}
              className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-bold text-brand-plum">{opt.name}</p>
                  {opt.servings && (
                    <span className="text-xs px-2.5 py-0.5 rounded-full bg-brand-lilac-soft text-brand-plum font-semibold">
                      {opt.servings}
                    </span>
                  )}
                </div>
                {opt.description && (
                  <p className="text-xs text-brand-muted mt-0.5">
                    {opt.description}
                  </p>
                )}
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <div className="flex items-center gap-1.5 text-xs">
                  <span className="text-brand-muted">USD</span>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    defaultValue={opt.priceDelta}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (!Number.isNaN(val) && val !== opt.priceDelta) {
                        updatePrice(opt, val);
                      }
                    }}
                    className="w-20 min-h-[38px] px-2.5 rounded-lg border border-brand-lilac/60 text-sm font-bold text-brand-plum tabular-nums"
                  />
                  <span className="text-xs text-brand-muted tabular-nums">
                    ({formatUSD(opt.priceDelta)})
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => toggleAvailable(opt)}
                  className={`min-h-[38px] px-3 rounded-full text-xs font-semibold border ${
                    opt.isAvailable
                      ? "bg-emerald-50 text-emerald-800 border-emerald-200"
                      : "bg-rose-50 text-rose-800 border-rose-200"
                  }`}
                >
                  {opt.isAvailable ? "Activo" : "Oculto"}
                </button>

                <button
                  type="button"
                  onClick={() => handleDelete(opt)}
                  aria-label={`Eliminar ${opt.name}`}
                  className="min-w-[38px] min-h-[38px] rounded-lg text-rose-700 hover:bg-rose-50 inline-flex items-center justify-center"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminShell>
  );
}
