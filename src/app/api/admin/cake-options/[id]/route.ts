import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

const PatchCakeOptionSchema = z.object({
  group: z.enum(["SIZE", "SPONGE", "FILLING", "FROSTING"]).optional(),
  name: z.string().trim().min(2).max(120).optional(),
  description: z.string().trim().max(300).optional(),
  priceDelta: z.number().min(0).max(5000).optional(),
  servings: z.string().trim().max(60).nullable().optional(),
  isAvailable: z.boolean().optional(),
  sortOrder: z.number().int().optional(),
});

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const parsed = PatchCakeOptionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const updated = await prisma.cakeOption.update({
      where: { id },
      data: parsed.data,
    });

    return NextResponse.json({ cakeOption: updated });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "No se pudo actualizar la opción." },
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
    await prisma.cakeOption.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "No se pudo eliminar la opción." },
      { status: 400 }
    );
  }
}
