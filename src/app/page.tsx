import React from "react";
import { prisma } from "@/lib/prisma";
import {
  safeJsonParse,
  type CakeOptionGroup,
  type ProductTopping,
  type ProductVariant,
} from "@/lib/constants";
import { Navbar } from "@/components/store/Navbar";
import { StoreSparkWrapper } from "@/components/store/StoreSparkWrapper";
import { Hero } from "@/components/store/Hero";
import { BakeryMarqueeBand } from "@/components/store/BakeryMarqueeBand";
import { StoreCatalogShowcase } from "@/components/store/StoreCatalogShowcase";
import { CakeBuilderSection } from "@/components/store/CakeBuilderSection";
import { HowItWorksSection } from "@/components/store/HowItWorksSection";
import { CartDrawer } from "@/components/store/CartDrawer";
import { Footer } from "@/components/store/Footer";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const [productsRaw, cakeOptionsRaw, settingsRow] = await Promise.all([
    prisma.product.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.cakeOption.findMany({
      where: { isAvailable: true },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    }),
    prisma.businessSettings.findUnique({ where: { id: "default" } }),
  ]);

  const products = productsRaw.map((p) => ({
    id: p.id,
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
    variants: safeJsonParse<ProductVariant[]>(p.variantsJson, []),
    toppings: safeJsonParse<ProductTopping[]>(p.toppingsJson, []),
    allowsNotes: p.allowsNotes,
  }));

  const cakeOptions = cakeOptionsRaw.map((o) => ({
    ...o,
    group: o.group as CakeOptionGroup,
  }));

  const largeOrderThreshold = settingsRow?.largeOrderThreshold ?? 40;
  const outsideAmssShippingFee = settingsRow?.outsideAmssShippingFee ?? 3;
  const minLeadTimeHours = settingsRow?.minLeadTimeHours ?? 48;
  const whatsappPhone = settingsRow?.whatsappPhone ?? "50370000000";

  return (
    <>
      <Navbar />
      <StoreSparkWrapper>
        <main className="flex-1">
          <Hero />
          <BakeryMarqueeBand />
          <StoreCatalogShowcase products={products} />
          <CakeBuilderSection cakeOptions={cakeOptions} />
          <HowItWorksSection
            outsideAmssShippingFee={outsideAmssShippingFee}
            minLeadTimeHours={minLeadTimeHours}
            largeOrderThreshold={largeOrderThreshold}
          />
        </main>
      </StoreSparkWrapper>
      <Footer whatsappPhone={whatsappPhone} />
      <CartDrawer largeOrderThreshold={largeOrderThreshold} />
    </>
  );
}
