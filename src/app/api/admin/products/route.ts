import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  safeJsonParse,
  type ProductTopping,
  type ProductVariant,
} from "@/lib/constants";

export const dynamic = "force-dynamic";

const ProductSchema = z.object({
  slug: z.string().trim().min(2).max(100),
  name: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(80),
  description: z.string().trim().min(2).max(500),
  basePrice: z.number().min(0).max(5000),
  isQuoteOnly: z.boolean().default(false),
  imageUrl: z.string().trim().min(1).max(500),
  isSeasonal: z.boolean().default(true),
  isAvailable: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
  allowsNotes: z.boolean().default(true),
  variants: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        price: z.number().min(0),
        isDefault: z.boolean().optional(),
      })
    )
    .default([]),
  toppings: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        priceDelta: z.number().min(0),
        tier: z.enum(["standard", "premium"]),
      })
    )
    .default([]),
});

function serializeProduct(p: {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  basePrice: number;
  isQuoteOnly: boolean;
  imageUrl: string;
  isSeasonal: boolean;
  isAvailable: boolean;
  sortOrder: number;
  variantsJson: string;
  toppingsJson: string;
  allowsNotes: boolean;
}) {
  return {
    ...p,
    variants: safeJsonParse<ProductVariant[]>(p.variantsJson, []),
    toppings: safeJsonParse<ProductTopping[]>(p.toppingsJson, []),
  };
}

export async function GET() {
  try {
    await requireAdmin();
    const products = await prisma.product.findMany({
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    });
    return NextResponse.json({ products: products.map(serializeProduct) });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Error al listar productos." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = ProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const created = await prisma.product.create({
      data: {
        slug: d.slug,
        name: d.name,
        category: d.category,
        description: d.description,
        basePrice: d.basePrice,
        isQuoteOnly: d.isQuoteOnly,
        imageUrl: d.imageUrl,
        isSeasonal: d.isSeasonal,
        isAvailable: d.isAvailable,
        sortOrder: d.sortOrder,
        allowsNotes: d.allowsNotes,
        variantsJson: JSON.stringify(d.variants),
        toppingsJson: JSON.stringify(d.toppings),
      },
    });

    return NextResponse.json(
      { product: serializeProduct(created) },
      { status: 201 }
    );
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    console.error("POST /api/admin/products error:", error);
    return NextResponse.json(
      { error: "No se pudo crear el producto (verifica que el slug sea único)." },
      { status: 400 }
    );
  }
}
