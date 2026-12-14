"use client";

import React, { useMemo, useState } from "react";
import type { ProductDTO } from "@/lib/constants";
import FlowingMenu, {
  type FlowingMenuItem,
} from "@/components/reactbits/FlowingMenu";
import { ScallopDivider } from "./ScallopDivider";
import { CatalogSection } from "./CatalogSection";
import { ProductModal } from "./ProductModal";

export function StoreCatalogShowcase({ products }: { products: ProductDTO[] }) {
  const [selectedProduct, setSelectedProduct] = useState<ProductDTO | null>(
    null
  );

  const featuredProducts = useMemo(() => {
    const bySlug = new Map(products.map((p) => [p.slug, p]));
    return {
      pie: bySlug.get("pie-de-manzana") ?? products[0],
      roles: bySlug.get("roles-de-canela") ?? products[1],
      cheesecake: bySlug.get("cheesecake") ?? products[2],
    };
  }, [products]);

  const flowingItems: FlowingMenuItem[] = useMemo(() => {
    const items: FlowingMenuItem[] = [];
    if (featuredProducts.pie) {
      items.push({
        text: featuredProducts.pie.name,
        meta: "$12.00 · Masa artesanal",
        marquee: "Pie de manzana · Dorado y especiado",
        image: featuredProducts.pie.imageUrl,
      });
    }
    if (featuredProducts.roles) {
      items.push({
        text: featuredProducts.roles.name,
        meta: "$2.75 c/u · Cajas 4/6/8/12",
        marquee: "Roles de canela · Glaseado cream cheese",
        image: featuredProducts.roles.imageUrl,
      });
    }
    if (featuredProducts.cheesecake) {
      items.push({
        text: featuredProducts.cheesecake.name,
        meta: "$22.00 · Toppings & Nutella®",
        marquee: "Cheesecake horneado · Fresa · Oreo · Blueberry",
        image: featuredProducts.cheesecake.imageUrl,
      });
    }
    items.push({
      text: "Pasteles por capas",
      meta: "5 pasos · A tu medida",
      marquee: "Diseña tu pastel · Bizcocho · Rellenos · Dedicatoria",
      image: "/images/products/pastel-personalizado.jpg",
    });
    return items;
  }, [featuredProducts]);

  const handleFlowingClick = (item: FlowingMenuItem) => {
    if (item.text === "Pasteles por capas") {
      document
        .getElementById("constructor-pastel")
        ?.scrollIntoView({ behavior: "smooth" });
      return;
    }
    const found = products.find((p) => p.name === item.text);
    if (found && found.isAvailable) {
      setSelectedProduct(found);
    }
  };

  return (
    <>
      {/* Vitrina Editorial Oscura en Ciruela con FlowingMenu */}
      <section
        id="especialidades"
        className="bg-brand-plum text-brand-cream overflow-hidden"
      >
        <ScallopDivider fill="#3B2854" bgClass="bg-brand-lilac-soft" />

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-8 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-gold">
              Selección del Obrador
            </span>
            <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-bold text-brand-cream">
              Nuestras creaciones{" "}
              <em className="italic font-semibold text-brand-gold">estrella</em>
            </h2>
          </div>
          <p className="text-sm text-brand-lilac-soft max-w-sm">
            Desliza o haz clic sobre cualquier especialidad para personalizarla
            al instante.
          </p>
        </div>

        <div className="h-[340px] sm:h-[400px] border-t border-b border-brand-lilac/20">
          <FlowingMenu
            items={flowingItems}
            bgColor="#3B2854"
            textColor="#F7F5EE"
            marqueeBgColor="#F7F5EE"
            marqueeTextColor="#3B2854"
            borderColor="rgba(230, 223, 243, 0.22)"
            imageShape="pill"
            align="left"
            showIndex
            showArrow
            onItemClick={handleFlowingClick}
            ariaLabel="Especialidades de Debbie's Bakery"
            className="font-display"
          />
        </div>

        <ScallopDivider fill="#FFFFFF" bgClass="bg-brand-plum" />
      </section>

      {/* Catálogo Completo con SpotlightCard */}
      <CatalogSection
        products={products}
        onSelectProduct={(product) => setSelectedProduct(product)}
      />

      {selectedProduct && (
        <ProductModal
          product={selectedProduct}
          onClose={() => setSelectedProduct(null)}
        />
      )}
    </>
  );
}
