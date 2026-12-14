import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import {
  safeJsonParse,
  type ProductTopping,
  type ProductVariant,
} from "@/lib/constants";

const PatchProductSchema = z.object({
  slug: z.string().trim().min(2).max(100).optional(),
  name: z.string().trim().min(2).max(120).optional(),
  category: z.string().trim().min(2).max(80).optional(),
  description: z.string().trim().min(2).max(500).optional(),
  basePrice: z.number().min(0).max(5000).optional(),
  isQuoteOnly: z.boolean().optional(),
  imageUrl: z.string().trim().min(1).max(500).optional(),
  isSeasonal: z.boolean().optional(),
  isAvailable: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
  allowsNotes: z.boolean().optional(),
  variants: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        price: z.number().min(0),
        isDefault: z.boolean().optional(),
      })
    )
    .optional(),
  toppings: z
    .array(
      z.object({
        id: z.string().min(1),
        label: z.string().min(1),
        priceDelta: z.number().min(0),
        tier: z.enum(["standard", "premium"]),
      })
    )
    .optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const parsed = PatchProductSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.product.update({
      where: { id },
      data: {
        ...(d.slug !== undefined && { slug: d.slug }),
        ...(d.name !== undefined && { name: d.name }),
        ...(d.category !== undefined && { category: d.category }),
        ...(d.description !== undefined && { description: d.description }),
        ...(d.basePrice !== undefined && { basePrice: d.basePrice }),
        ...(d.isQuoteOnly !== undefined && { isQuoteOnly: d.isQuoteOnly }),
        ...(d.imageUrl !== undefined && { imageUrl: d.imageUrl }),
        ...(d.isSeasonal !== undefined && { isSeasonal: d.isSeasonal }),
        ...(d.isAvailable !== undefined && { isAvailable: d.isAvailable }),
        ...(d.sortOrder !== undefined && { sortOrder: d.sortOrder }),
        ...(d.allowsNotes !== undefined && { allowsNotes: d.allowsNotes }),
        ...(d.variants !== undefined && {
          variantsJson: JSON.stringify(d.variants),
        }),
        ...(d.toppings !== undefined && {
          toppingsJson: JSON.stringify(d.toppings),
        }),
      },
    });

    return NextResponse.json({
      product: {
        ...updated,
        variants: safeJsonParse<ProductVariant[]>(updated.variantsJson, []),
        toppings: safeJsonParse<ProductTopping[]>(updated.toppingsJson, []),
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "No se pudo actualizar el producto." },
      { status: 400 }
    );
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "No se pudo eliminar el producto." },
      { status: 400 }
    );
  }
}
