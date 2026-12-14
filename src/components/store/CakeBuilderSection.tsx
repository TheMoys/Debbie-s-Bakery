"use client";

import React, { useMemo, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  ChevronLeft,
  ChevronRight,
  ImagePlus,
  Layers,
  Loader2,
  Sparkles,
  Trash2,
} from "lucide-react";
import {
  formatUSD,
  type CakeOptionDTO,
  type CakeOptionGroup,
} from "@/lib/constants";
import { useCart } from "@/context/CartContext";
import Magnet from "@/components/reactbits/Magnet";

const STEPS: Array<{
  key: CakeOptionGroup | "DETAILS";
  number: number;
  label: string;
}> = [
  { key: "SIZE", number: 1, label: "Tamaño" },
  { key: "SPONGE", number: 2, label: "Bizcocho" },
  { key: "FILLING", number: 3, label: "Relleno(s)" },
  { key: "FROSTING", number: 4, label: "Cobertura" },
  { key: "DETAILS", number: 5, label: "Dedicatoria y foto" },
];

function getSpongeColors(name: string): { bg: string; border: string } {
  const lower = name.toLowerCase();
  if (lower.includes("chocolate")) return { bg: "#5C3A28", border: "#3E2518" };
  if (lower.includes("red velvet")) return { bg: "#8F2438", border: "#6A1727" };
  if (lower.includes("zanahoria")) return { bg: "#D18649", border: "#A6612B" };
  if (lower.includes("limón")) return { bg: "#F4E49C", border: "#D5BF63" };
  return { bg: "#F4DFB6", border: "#DEC08A" }; // Vainilla
}

function getFillingColor(name: string): string {
  const lower = name.toLowerCase();
  if (lower.includes("fresa")) return "#C94865";
  if (lower.includes("dulce de leche")) return "#C68642";
  if (lower.includes("ganache") || lower.includes("chocolate")) return "#3F2418";
  if (lower.includes("nutella")) return "#5C331E";
  if (lower.includes("oreo")) return "#47434B";
  return "#FAF5EA"; // Cream Cheese
}

function getFrostingColors(name: string): {
  top: string;
  trim: string;
  isNaked: boolean;
} {
  const lower = name.toLowerCase();
  if (lower.includes("chocolate")) {
    return { top: "#4E2E1E", trim: "#381E12", isNaked: false };
  }
  if (lower.includes("queso")) {
    return { top: "#FFFDF7", trim: "#E6DFF3", isNaked: false };
  }
  if (lower.includes("naked")) {
    return { top: "#FAF4E8", trim: "#A89BCB", isNaked: true };
  }
  return { top: "#F7EFFB", trim: "#A89BCB", isNaked: false };
}

function CakeLayerPreview({
  sizeName,
  spongeName,
  fillingNames,
  frostingName,
  dedication,
}: {
  sizeName: string;
  spongeName: string;
  fillingNames: string[];
  frostingName: string;
  dedication: string;
}) {
  const sponge = getSpongeColors(spongeName);
  const frosting = getFrostingColors(frostingName);
  const isTwoTier = sizeName.toLowerCase().includes("dos pisos");
  const widthClass = sizeName.toLowerCase().includes("mini")
    ? "w-44"
    : sizeName.toLowerCase().includes("grande")
    ? "w-64"
    : "w-56";

  const fillingA = getFillingColor(fillingNames[0] ?? "");
  const fillingB = getFillingColor(fillingNames[1] ?? fillingNames[0] ?? "");

  return (
    <div className="bg-bakery-paper py-7 px-4 flex flex-col items-center justify-center min-h-[250px] relative overflow-hidden">
      <div className="flex flex-col items-center">
        {isTwoTier && (
          <motion.div
            layout
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-36 flex flex-col items-center mb-0.5"
          >
            <div
              className="w-full h-3 rounded-t-xl border-x border-t transition-colors duration-300"
              style={{
                backgroundColor: frosting.top,
                borderColor: frosting.trim,
              }}
            />
            <div
              className="w-full h-5 border-x transition-colors duration-300"
              style={{
                backgroundColor: sponge.bg,
                borderColor: sponge.border,
              }}
            />
            <div
              className="w-full h-2 border-x border-brand-plum/15 transition-colors duration-300"
              style={{ backgroundColor: fillingA }}
            />
            <div
              className="w-full h-5 border-x transition-colors duration-300"
              style={{
                backgroundColor: sponge.bg,
                borderColor: sponge.border,
              }}
            />
          </motion.div>
        )}

        <motion.div
          layout
          className={`${widthClass} flex flex-col items-center transition-all duration-300`}
        >
          {/* Cobertura superior */}
          <div
            className="w-full h-5 rounded-t-2xl border-x border-t flex items-center justify-center px-2 transition-colors duration-300 relative"
            style={{
              backgroundColor: frosting.top,
              borderColor: frosting.trim,
            }}
          >
            <div className="flex gap-2">
              {[0, 1, 2, 3, 4].map((dot) => (
                <span
                  key={dot}
                  className="w-2 h-2 rounded-full opacity-80"
                  style={{ backgroundColor: frosting.trim }}
                />
              ))}
            </div>
          </div>

          {/* Capa superior de bizcocho */}
          <div
            className="w-full h-8 border-x transition-colors duration-300"
            style={{
              backgroundColor: sponge.bg,
              borderColor: sponge.border,
              opacity: frosting.isNaked ? 0.96 : 1,
            }}
          />

          {/* Relleno 1 */}
          <div
            className="w-full h-3 border-x border-brand-plum/15 transition-colors duration-300"
            style={{ backgroundColor: fillingA }}
          />

          {/* Capa media de bizcocho */}
          <div
            className="w-full h-7 border-x transition-colors duration-300"
            style={{
              backgroundColor: sponge.bg,
              borderColor: sponge.border,
            }}
          />

          {/* Relleno 2 */}
          <div
            className="w-full h-3 border-x border-brand-plum/15 transition-colors duration-300"
            style={{ backgroundColor: fillingB }}
          />

          {/* Capa base de bizcocho */}
          <div
            className="w-full h-8 border-x border-b rounded-b-md transition-colors duration-300"
            style={{
              backgroundColor: sponge.bg,
              borderColor: sponge.border,
            }}
          />
        </motion.div>

        {/* Plato cerámico artesanal */}
        <div className="w-72 max-w-full h-3 bg-white border border-brand-gold/70 rounded-full shadow-sm -mt-0.5" />
        <div className="w-24 h-2.5 bg-brand-lilac-soft border-x border-b border-brand-gold/50 rounded-b-xl" />
      </div>

      {dedication.trim() && (
        <motion.div
          initial={{ opacity: 0, scale: 0.94 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mt-4 px-4 py-1 rounded-full bg-white/95 border border-brand-gold/60 shadow-sm max-w-full"
        >
          <p className="font-display italic text-sm text-brand-plum truncate">
            &ldquo;{dedication.trim()}&rdquo;
          </p>
        </motion.div>
      )}
    </div>
  );
}

export function CakeBuilderSection({
  cakeOptions,
}: {
  cakeOptions: CakeOptionDTO[];
}) {
  const { addCustomCakeItem } = useCart();

  const sizes = useMemo(
    () => cakeOptions.filter((o) => o.group === "SIZE"),
    [cakeOptions]
  );
  const sponges = useMemo(
    () => cakeOptions.filter((o) => o.group === "SPONGE"),
    [cakeOptions]
  );
  const fillings = useMemo(
    () => cakeOptions.filter((o) => o.group === "FILLING"),
    [cakeOptions]
  );
  const frostings = useMemo(
    () => cakeOptions.filter((o) => o.group === "FROSTING"),
    [cakeOptions]
  );

  const [step, setStep] = useState(0);
  const [sizeId, setSizeId] = useState<string>(sizes[1]?.id ?? sizes[0]?.id ?? "");
  const [spongeId, setSpongeId] = useState<string>(sponges[0]?.id ?? "");
  const [fillingIds, setFillingIds] = useState<string[]>(
    fillings[0]?.id ? [fillings[0].id] : []
  );
  const [frostingId, setFrostingId] = useState<string>(frostings[0]?.id ?? "");
  const [dedication, setDedication] = useState("");
  const [decorationNotes, setDecorationNotes] = useState("");
  const [referenceImageUrl, setReferenceImageUrl] = useState<string | null>(null);
  const [previewTab, setPreviewTab] = useState<"layers" | "photo">("layers");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [addedBanner, setAddedBanner] = useState(false);

  const selectedSize = sizes.find((s) => s.id === sizeId) ?? sizes[0];
  const selectedSponge = sponges.find((s) => s.id === spongeId) ?? sponges[0];
  const selectedFillings = fillings.filter((f) => fillingIds.includes(f.id));
  const selectedFrosting =
    frostings.find((f) => f.id === frostingId) ?? frostings[0];

  const estimatedPrice = useMemo(() => {
    const sum =
      (selectedSize?.priceDelta ?? 0) +
      (selectedSponge?.priceDelta ?? 0) +
      selectedFillings.reduce((acc, f) => acc + f.priceDelta, 0) +
      (selectedFrosting?.priceDelta ?? 0);
    return Math.round(sum * 100) / 100;
  }, [selectedSize, selectedSponge, selectedFillings, selectedFrosting]);

  const toggleFilling = (id: string) => {
    setFillingIds((prev) => {
      if (prev.includes(id)) {
        return prev.length === 1 ? prev : prev.filter((item) => item !== id);
      }
      if (prev.length >= 2) {
        return [prev[1], id];
      }
      return [...prev, id];
    });
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadError(null);
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        throw new Error(data.error || "No se pudo subir la imagen.");
      }
      setReferenceImageUrl(data.url);
      setPreviewTab("photo");
    } catch (err) {
      setUploadError(
        err instanceof Error ? err.message : "Error al subir la imagen."
      );
    } finally {
      setUploading(false);
    }
  };

  const handleAddCake = () => {
    if (
      !selectedSize ||
      !selectedSponge ||
      selectedFillings.length === 0 ||
      !selectedFrosting
    ) {
      return;
    }

    addCustomCakeItem({
      itemType: "CUSTOM_CAKE",
      name: `Pastel personalizado (${selectedSize.name})`,
      imageUrl: referenceImageUrl || "/images/products/pastel-personalizado.jpg",
      quantity: 1,
      unitPrice: estimatedPrice,
      isQuoteOnly: false,
      cakeConfig: {
        sizeId: selectedSize.id,
        sizeName: selectedSize.name,
        servings: selectedSize.servings,
        spongeId: selectedSponge.id,
        spongeName: selectedSponge.name,
        fillingIds: selectedFillings.map((f) => f.id),
        fillingNames: selectedFillings.map((f) => f.name),
        frostingId: selectedFrosting.id,
        frostingName: selectedFrosting.name,
        dedication: dedication.trim(),
        decorationNotes: decorationNotes.trim(),
        referenceImageUrl,
      },
    });
    setAddedBanner(true);
    setTimeout(() => setAddedBanner(false), 3000);
  };

  if (sizes.length === 0) return null;

  return (
    <section
      id="constructor-pastel"
      className="py-16 sm:py-20 bg-bakery-paper border-b border-brand-lilac/40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl mb-10 space-y-2">
          <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-brand-purple">
            <Sparkles aria-hidden="true" className="w-3.5 h-3.5 text-amber-800" />
            Pastelería Personalizada
          </span>
          <h2 className="font-display text-3xl sm:text-4xl font-bold text-brand-plum">
            Diseña tu pastel{" "}
            <em className="italic font-semibold text-brand-purple">
              paso a paso
            </em>
          </h2>
          <p className="text-sm sm:text-base text-brand-muted">
            Combina tamaño, bizcocho, hasta 2 rellenos, cobertura y visualiza
            tus capas en tiempo real.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Wizard */}
          <div className="lg:col-span-7 bg-white rounded-3xl border border-brand-lilac/60 shadow-card p-6 sm:p-8 space-y-6">
            <div className="space-y-1.5">
              <div
                className="grid grid-cols-5 gap-2"
                role="group"
                aria-label="Pasos del diseñador de pastel"
              >
                {STEPS.map((s, idx) => {
                  const active = idx === step;
                  const completed = idx < step;
                  return (
                    <button
                      key={s.key}
                      type="button"
                      aria-pressed={active}
                      aria-label={`Paso ${s.number}: ${s.label}`}
                      onClick={() => setStep(idx)}
                      className={`min-h-[44px] px-2 py-2 rounded-xl text-xs font-semibold flex flex-col items-center justify-center gap-0.5 transition-all border ${
                        active
                          ? "bg-brand-plum text-white border-brand-plum shadow-sm"
                          : completed
                          ? "bg-brand-lilac-soft text-brand-plum border-brand-purple/40"
                          : "bg-brand-cream text-brand-muted border-brand-purple/25 hover:border-brand-purple"
                      }`}
                    >
                      <span className="tabular-nums font-bold">{s.number}</span>
                      <span className="hidden sm:inline truncate max-w-full">
                        {s.label}
                      </span>
                    </button>
                  );
                })}
              </div>
              <p className="sm:hidden text-xs font-semibold text-brand-purple text-center">
                Paso {STEPS[step].number}: {STEPS[step].label}
              </p>
            </div>

            <AnimatePresence mode="wait">
              <motion.div
                key={step}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
              >
                {step === 0 && (
                  <div className="space-y-4">
                    <h3 className="font-display text-2xl font-bold text-brand-plum">
                      Elige el tamaño y porciones
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {sizes.map((opt) => {
                        const selected = opt.id === selectedSize?.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setSizeId(opt.id)}
                            className={`p-4 rounded-2xl border text-left transition-all min-h-[96px] flex flex-col justify-between ${
                              selected
                                ? "bg-brand-lilac-soft/75 border-brand-purple ring-1 ring-brand-purple"
                                : "bg-brand-cream/60 border-brand-purple/35 hover:border-brand-purple"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                <p className="font-semibold text-brand-plum">
                                  {opt.name}
                                </p>
                                {opt.servings && (
                                  <p className="text-xs font-semibold text-brand-purple mt-0.5">
                                    {opt.servings}
                                  </p>
                                )}
                              </div>
                              <span className="font-bold text-brand-plum tabular-nums">
                                {formatUSD(opt.priceDelta)}
                              </span>
                            </div>
                            {opt.description && (
                              <p className="text-xs text-brand-muted mt-2">
                                {opt.description}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 1 && (
                  <div className="space-y-4">
                    <h3 className="font-display text-2xl font-bold text-brand-plum">
                      Elige el sabor del bizcocho
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {sponges.map((opt) => {
                        const selected = opt.id === selectedSponge?.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setSpongeId(opt.id)}
                            className={`p-4 rounded-2xl border text-left transition-all min-h-[84px] flex flex-col justify-between ${
                              selected
                                ? "bg-brand-lilac-soft/75 border-brand-purple ring-1 ring-brand-purple"
                                : "bg-brand-cream/60 border-brand-purple/35 hover:border-brand-purple"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold text-brand-plum">
                                {opt.name}
                              </p>
                              <span className="text-sm font-bold text-brand-purple tabular-nums">
                                {opt.priceDelta > 0
                                  ? `+${formatUSD(opt.priceDelta)}`
                                  : "Incluido"}
                              </span>
                            </div>
                            {opt.description && (
                              <p className="text-xs text-brand-muted mt-1.5">
                                {opt.description}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 2 && (
                  <div className="space-y-4">
                    <h3 className="font-display text-2xl font-bold text-brand-plum">
                      Elige hasta 2 rellenos
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {fillings.map((opt) => {
                        const selected = fillingIds.includes(opt.id);
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => toggleFilling(opt.id)}
                            className={`p-4 rounded-2xl border text-left transition-all min-h-[84px] flex flex-col justify-between ${
                              selected
                                ? "bg-brand-lilac-soft/75 border-brand-purple ring-1 ring-brand-purple"
                                : "bg-brand-cream/60 border-brand-purple/35 hover:border-brand-purple"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <span className="inline-flex items-center gap-2 font-semibold text-brand-plum">
                                <span
                                  className={`w-4 h-4 rounded flex items-center justify-center border-2 shrink-0 ${
                                    selected
                                      ? "bg-brand-purple border-brand-purple text-white"
                                      : "border-brand-purple/50"
                                  }`}
                                >
                                  {selected && <Check className="w-3 h-3" />}
                                </span>
                                {opt.name}
                              </span>
                              <span className="text-sm font-bold text-brand-purple tabular-nums shrink-0">
                                {opt.priceDelta > 0
                                  ? `+${formatUSD(opt.priceDelta)}`
                                  : "Incluido"}
                              </span>
                            </div>
                            {opt.description && (
                              <p className="text-xs text-brand-muted mt-1.5">
                                {opt.description}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 3 && (
                  <div className="space-y-4">
                    <h3 className="font-display text-2xl font-bold text-brand-plum">
                      Cobertura y acabado
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {frostings.map((opt) => {
                        const selected = opt.id === selectedFrosting?.id;
                        return (
                          <button
                            key={opt.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => setFrostingId(opt.id)}
                            className={`p-4 rounded-2xl border text-left transition-all min-h-[84px] flex flex-col justify-between ${
                              selected
                                ? "bg-brand-lilac-soft/75 border-brand-purple ring-1 ring-brand-purple"
                                : "bg-brand-cream/60 border-brand-purple/35 hover:border-brand-purple"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <p className="font-semibold text-brand-plum">
                                {opt.name}
                              </p>
                              <span className="text-sm font-bold text-brand-purple tabular-nums">
                                {opt.priceDelta > 0
                                  ? `+${formatUSD(opt.priceDelta)}`
                                  : "Incluido"}
                              </span>
                            </div>
                            {opt.description && (
                              <p className="text-xs text-brand-muted mt-1.5">
                                {opt.description}
                              </p>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {step === 4 && (
                  <div className="space-y-4">
                    <h3 className="font-display text-2xl font-bold text-brand-plum">
                      Dedicatoria, detalles e imagen de referencia
                    </h3>
                    <div className="space-y-3">
                      <div>
                        <label
                          htmlFor="cake-dedication"
                          className="block text-sm font-semibold text-brand-plum mb-1.5"
                        >
                          Texto de dedicatoria (opcional)
                        </label>
                        <input
                          id="cake-dedication"
                          type="text"
                          maxLength={120}
                          value={dedication}
                          onChange={(e) => setDedication(e.target.value)}
                          placeholder="Ej. Feliz cumpleaños Sofía"
                          className="w-full min-h-[44px] rounded-xl border border-brand-purple/50 bg-brand-cream/40 px-3.5 text-sm text-brand-ink placeholder:text-brand-muted"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="cake-notes"
                          className="block text-sm font-semibold text-brand-plum mb-1.5"
                        >
                          Colores, temática o notas de decoración
                        </label>
                        <textarea
                          id="cake-notes"
                          rows={3}
                          maxLength={500}
                          value={decorationNotes}
                          onChange={(e) => setDecorationNotes(e.target.value)}
                          placeholder="Describe paleta de colores, flores, perlitas doradas, alergias o detalles..."
                          className="w-full rounded-xl border border-brand-purple/50 bg-brand-cream/40 px-3.5 py-2.5 text-sm text-brand-ink placeholder:text-brand-muted"
                        />
                      </div>

                      <div>
                        <p className="block text-sm font-semibold text-brand-plum mb-1.5">
                          Imagen de referencia (opcional, máx. 5 MB)
                        </p>
                        {referenceImageUrl ? (
                          <div className="flex items-center justify-between gap-3 px-4 py-2.5 rounded-2xl bg-brand-lilac-soft/50 border border-brand-purple/40">
                            <span className="text-xs font-semibold text-brand-plum">
                              Imagen adjuntada (previsualizada en el resumen)
                            </span>
                            <button
                              type="button"
                              onClick={() => {
                                setReferenceImageUrl(null);
                                setPreviewTab("layers");
                              }}
                              aria-label="Quitar imagen de referencia"
                              className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center rounded-xl text-rose-700 hover:bg-rose-50 transition-colors"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ) : (
                          <label className="min-h-[84px] rounded-2xl border-2 border-dashed border-brand-purple/50 bg-brand-cream/40 hover:bg-brand-lilac-soft/40 focus-within:ring-2 focus-within:ring-brand-purple focus-within:ring-offset-2 transition-colors flex flex-col items-center justify-center gap-1.5 p-4 cursor-pointer text-center">
                            {uploading ? (
                              <Loader2 className="w-5 h-5 text-brand-purple animate-spin" />
                            ) : (
                              <ImagePlus className="w-5 h-5 text-brand-purple" />
                            )}
                            <span className="text-sm font-semibold text-brand-plum">
                              {uploading
                                ? "Subiendo imagen..."
                                : "Sube una foto de inspiración (JPG, PNG o WebP)"}
                            </span>
                            <input
                              type="file"
                              accept="image/jpeg,image/png,image/webp"
                              className="sr-only"
                              onChange={handleImageUpload}
                              disabled={uploading}
                            />
                          </label>
                        )}
                        {uploadError && (
                          <p className="text-xs font-medium text-rose-700 mt-1.5">
                            {uploadError}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                )}
              </motion.div>
            </AnimatePresence>

            <div className="pt-4 border-t border-brand-lilac/40 flex items-center justify-between gap-3">
              <button
                type="button"
                disabled={step === 0}
                onClick={() => setStep((s) => Math.max(0, s - 1))}
                className="min-h-[44px] px-4 rounded-full border border-brand-purple/40 text-brand-plum text-sm font-semibold hover:bg-brand-lilac-soft/60 disabled:opacity-40 disabled:cursor-not-allowed inline-flex items-center gap-1.5 transition-colors"
              >
                <ChevronLeft aria-hidden="true" className="w-4 h-4" />
                Anterior
              </button>

              {step < STEPS.length - 1 ? (
                <button
                  type="button"
                  onClick={() =>
                    setStep((s) => Math.min(STEPS.length - 1, s + 1))
                  }
                  className="min-h-[44px] px-6 rounded-full bg-brand-purple text-white text-sm font-semibold hover:bg-brand-plum inline-flex items-center gap-1.5 transition-colors"
                >
                  Siguiente paso
                  <ChevronRight aria-hidden="true" className="w-4 h-4" />
                </button>
              ) : (
                <span className="text-xs font-medium text-brand-muted">
                  Confirma tu diseño en el resumen
                </span>
              )}
            </div>
          </div>

          {/* Live Summary Card con Vista de Capas Animadas */}
          <aside className="lg:col-span-5 bg-white rounded-3xl border border-brand-lilac/60 shadow-soft overflow-hidden sticky top-24">
            <div className="border-b border-brand-lilac/40">
              {referenceImageUrl && (
                <div className="px-4 py-2 bg-brand-cream flex items-center justify-center gap-2 border-b border-brand-lilac/40">
                  <button
                    type="button"
                    aria-pressed={previewTab === "layers"}
                    onClick={() => setPreviewTab("layers")}
                    className={`min-h-[44px] px-3.5 rounded-full text-xs font-semibold inline-flex items-center gap-1.5 transition-colors ${
                      previewTab === "layers"
                        ? "bg-brand-plum text-white"
                        : "text-brand-plum hover:bg-brand-lilac-soft"
                    }`}
                  >
                    <Layers aria-hidden="true" className="w-3.5 h-3.5" />
                    Vista de capas
                  </button>
                  <button
                    type="button"
                    aria-pressed={previewTab === "photo"}
                    onClick={() => setPreviewTab("photo")}
                    className={`min-h-[44px] px-3.5 rounded-full text-xs font-semibold transition-colors ${
                      previewTab === "photo"
                        ? "bg-brand-plum text-white"
                        : "text-brand-plum hover:bg-brand-lilac-soft"
                    }`}
                  >
                    Tu referencia
                  </button>
                </div>
              )}

              {previewTab === "photo" && referenceImageUrl ? (
                <div className="aspect-[16/10] w-full bg-brand-cream overflow-hidden">
                  <img
                    src={referenceImageUrl}
                    alt="Imagen de referencia subida para tu pastel"
                    className="w-full h-full object-cover"
                  />
                </div>
              ) : (
                <CakeLayerPreview
                  sizeName={selectedSize?.name ?? ""}
                  spongeName={selectedSponge?.name ?? ""}
                  fillingNames={selectedFillings.map((f) => f.name)}
                  frostingName={selectedFrosting?.name ?? ""}
                  dedication={dedication}
                />
              )}
            </div>

            <div className="p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-purple">
                    Resumen de tu diseño
                  </span>
                  <h3 className="font-display text-2xl font-bold text-brand-plum">
                    {selectedSize?.name}
                  </h3>
                  {selectedSize?.servings && (
                    <p className="text-xs text-brand-muted">
                      Rinde aprox. {selectedSize.servings}
                    </p>
                  )}
                </div>
                <div className="text-right">
                  <span className="text-xs text-brand-muted block">
                    Estimado
                  </span>
                  <span className="text-2xl font-bold text-brand-plum tabular-nums">
                    {formatUSD(estimatedPrice)}
                  </span>
                </div>
              </div>

              <dl className="space-y-2.5 text-sm border-t border-b border-brand-lilac/40 py-4">
                <div className="flex justify-between gap-3">
                  <dt className="text-brand-muted">Bizcocho</dt>
                  <dd className="font-semibold text-brand-plum text-right">
                    {selectedSponge?.name}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-brand-muted">Relleno(s)</dt>
                  <dd className="font-semibold text-brand-plum text-right">
                    {selectedFillings.map((f) => f.name).join(" + ")}
                  </dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-brand-muted">Cobertura</dt>
                  <dd className="font-semibold text-brand-plum text-right">
                    {selectedFrosting?.name}
                  </dd>
                </div>
                {dedication.trim() && (
                  <div className="flex justify-between gap-3">
                    <dt className="text-brand-muted">Dedicatoria</dt>
                    <dd className="font-semibold text-brand-plum text-right italic">
                      &ldquo;{dedication.trim()}&rdquo;
                    </dd>
                  </div>
                )}
              </dl>

              <p className="text-xs text-brand-plum bg-brand-lilac-soft/70 px-3.5 py-2.5 rounded-xl border border-brand-lilac/60 leading-relaxed">
                El precio final se confirma al aceptar tu pedido antes de
                solicitar el <strong>50% de anticipo</strong>.
              </p>

              <Magnet padding={24} magnetStrength={4} maxOffset={6}>
                <button
                  type="button"
                  onClick={handleAddCake}
                  className="w-full min-h-[48px] px-6 rounded-full bg-brand-purple text-white text-sm font-semibold shadow-sm hover:bg-brand-plum active:scale-[0.98] transition-all"
                >
                  Agregar pastel al encargo · {formatUSD(estimatedPrice)}
                </button>
              </Magnet>

              {addedBanner && (
                <p
                  role="status"
                  aria-live="polite"
                  className="text-xs font-semibold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-2 rounded-xl text-center"
                >
                  Pastel añadido a tu encargo.
                </p>
              )}
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
