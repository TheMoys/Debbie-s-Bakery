"use client";

import React, { useMemo, useState } from "react";
import { motion } from "motion/react";
import { Plus, SlidersHorizontal } from "lucide-react";
import {
  PRODUCT_CATEGORIES,
  formatUSD,
  type ProductDTO,
} from "@/lib/constants";
import { useCart } from "@/context/CartContext";
import SpotlightCard from "@/components/reactbits/SpotlightCard";

export function CatalogSection({
  products,
  onSelectProduct,
}: {
  products: ProductDTO[];
  onSelectProduct: (product: ProductDTO) => void;
}) {
  const { addCatalogItem } = useCart();
  const [activeCategory, setActiveCategory] = useState<string>("Todos");

  const filteredProducts = useMemo(() => {
    if (activeCategory === "Todos") return products;
    return products.filter((p) => p.category === activeCategory);
  }, [products, activeCategory]);

  const handleOpenOrAdd = (product: ProductDTO) => {
    if (!product.isAvailable) return;
    if (
      product.variants.length > 0 ||
      product.toppings.length > 0 ||
      product.allowsNotes ||
      product.isQuoteOnly
    ) {
      onSelectProduct(product);
      return;
    }
    addCatalogItem({
      itemType: "CATALOG",
      productId: product.id,
      name: product.name,
      imageUrl: product.imageUrl,
      quantity: 1,
      unitPrice: product.basePrice,
      isQuoteOnly: product.isQuoteOnly,
      toppings: [],
    });
  };

  return (
    <section
      id="catalogo"
      className="py-16 sm:py-20 bg-white border-b border-brand-lilac/40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="space-y-1.5 max-w-xl">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-purple">
              Catálogo Completo
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-brand-plum">
              Postres recién horneados{" "}
              <em className="italic font-semibold text-brand-purple">
                para encargar
              </em>
            </h2>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="group"
            aria-label="Filtrar catálogo por categoría"
          >
            {PRODUCT_CATEGORIES.map((category) => {
              const active = activeCategory === category;
              return (
                <button
                  key={category}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setActiveCategory(category)}
                  className={`min-h-[44px] px-4 rounded-full text-sm font-semibold transition-all ${
                    active
                      ? "bg-brand-plum text-white shadow-sm"
                      : "bg-brand-cream text-brand-plum border border-brand-purple/30 hover:bg-brand-lilac-soft/70"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {filteredProducts.map((product, index) => {
            const opensModal =
              product.variants.length > 0 ||
              product.toppings.length > 0 ||
              product.allowsNotes ||
              product.isQuoteOnly;
            const minPrice =
              product.variants.length > 0
                ? Math.min(...product.variants.map((v) => v.price))
                : product.basePrice;

            return (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 18 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(index * 0.05, 0.25),
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="h-full"
              >
                <SpotlightCard
                  theme="light"
                  spotlightColor="rgba(230, 181, 97, 0.28)"
                  borderGlow={0.35}
                  intensity={0.9}
                  className="group h-full !p-0 !rounded-3xl !bg-brand-cream border border-brand-lilac/60 shadow-card hover:-translate-y-1 hover:shadow-soft transition-all duration-200 flex flex-col"
                >
                  <div className="relative aspect-[4/3] overflow-hidden bg-white">
                    <img
                      src={product.imageUrl}
                      alt={product.name}
                      className={`w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.04] ${
                        !product.isAvailable ? "opacity-55 grayscale" : ""
                      }`}
                    />
                    <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                      {!product.isAvailable && (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-brand-ink text-white">
                          Agotado
                        </span>
                      )}
                      {product.isAvailable && product.isQuoteOnly && (
                        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-brand-gold text-brand-ink">
                          A cotización
                        </span>
                      )}
                      {product.isAvailable &&
                        !product.isQuoteOnly &&
                        product.isSeasonal && (
                          <span className="px-2.5 py-1 rounded-full text-xs font-semibold bg-white/95 text-brand-plum border border-brand-lilac/60">
                            De temporada
                          </span>
                        )}
                    </div>

                    <div className="absolute bottom-3 right-3 px-3 py-1 rounded-full bg-brand-cream/95 backdrop-blur-sm border border-brand-gold/70 shadow-sm">
                      <span className="text-sm font-bold text-brand-plum tabular-nums">
                        {product.variants.length > 0 ? "Desde " : ""}
                        {formatUSD(minPrice)}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4 relative z-10">
                    <div className="space-y-1.5">
                      <h3 className="font-display text-xl font-bold text-brand-plum leading-snug">
                        {product.name}
                      </h3>
                      <p className="text-sm text-brand-muted leading-relaxed line-clamp-2">
                        {product.description}
                      </p>
                    </div>

                    <button
                      type="button"
                      disabled={!product.isAvailable}
                      onClick={() => handleOpenOrAdd(product)}
                      className="w-full min-h-[44px] px-4 rounded-full bg-white border border-brand-purple text-brand-plum text-sm font-semibold hover:bg-brand-purple hover:text-white active:scale-[0.98] disabled:bg-brand-cream disabled:text-brand-muted disabled:border-brand-purple/25 disabled:cursor-not-allowed transition-all inline-flex items-center justify-center gap-2"
                    >
                      {!product.isAvailable ? (
                        <span>No disponible</span>
                      ) : opensModal ? (
                        <>
                          <SlidersHorizontal
                            aria-hidden="true"
                            className="w-4 h-4"
                          />
                          <span>Elegir opciones</span>
                        </>
                      ) : (
                        <>
                          <Plus aria-hidden="true" className="w-4 h-4" />
                          <span>Agregar al encargo</span>
                        </>
                      )}
                    </button>
                  </div>
                </SpotlightCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
