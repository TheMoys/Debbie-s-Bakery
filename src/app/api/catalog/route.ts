import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  safeJsonParse,
  type ProductTopping,
  type ProductVariant,
} from "@/lib/constants";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [productsRaw, cakeOptions, settingsRow] = await Promise.all([
      prisma.product.findMany({
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      }),
      prisma.cakeOption.findMany({
        where: { isAvailable: true },
        orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      }),
      prisma.businessSettings.findUnique({
        where: { id: "default" },
      }),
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

    // Never expose bankAccountNumber or sensitive bank fields on public catalog endpoint
    const settings = settingsRow
      ? {
          businessName: settingsRow.businessName,
          whatsappPhone: settingsRow.whatsappPhone,
          largeOrderThreshold: settingsRow.largeOrderThreshold,
          depositPercentage: settingsRow.depositPercentage,
          outsideAmssShippingFee: settingsRow.outsideAmssShippingFee,
          minLeadTimeHours: settingsRow.minLeadTimeHours,
          blockedDates: safeJsonParse<string[]>(
            settingsRow.blockedDatesJson,
            []
          ),
          orderNoticeText: settingsRow.orderNoticeText,
        }
      : {
          businessName: "Debbie's Bakery",
          whatsappPhone: "50370000000",
          largeOrderThreshold: 40,
          depositPercentage: 50,
          outsideAmssShippingFee: 3,
          minLeadTimeHours: 48,
          blockedDates: [],
          orderNoticeText:
            "Todos los encargos requieren mínimo 48 horas de anticipación.",
        };

    return NextResponse.json({ products, cakeOptions, settings });
  } catch (error) {
    console.error("GET /api/catalog error:", error);
    return NextResponse.json(
      { error: "No pudimos cargar el catálogo en este momento." },
      { status: 500 }
    );
  }
}
