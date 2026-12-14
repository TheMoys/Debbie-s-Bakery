import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

const CakeOptionSchema = z.object({
  group: z.enum(["SIZE", "SPONGE", "FILLING", "FROSTING"]),
  name: z.string().trim().min(2).max(120),
  description: z.string().trim().max(300).default(""),
  priceDelta: z.number().min(0).max(5000),
  servings: z.string().trim().max(60).nullable().optional(),
  isAvailable: z.boolean().default(true),
  sortOrder: z.number().int().default(0),
});

export async function GET() {
  try {
    await requireAdmin();
    const cakeOptions = await prisma.cakeOption.findMany({
      orderBy: [{ group: "asc" }, { sortOrder: "asc" }, { name: "asc" }],
    });
    return NextResponse.json({ cakeOptions });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Error al cargar opciones de pasteles." },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = CakeOptionSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const created = await prisma.cakeOption.create({
      data: {
        group: parsed.data.group,
        name: parsed.data.name,
        description: parsed.data.description,
        priceDelta: parsed.data.priceDelta,
        servings: parsed.data.servings || null,
        isAvailable: parsed.data.isAvailable,
        sortOrder: parsed.data.sortOrder,
      },
    });

    return NextResponse.json({ cakeOption: created }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "No se pudo crear la opción." },
      { status: 400 }
    );
  }
}
