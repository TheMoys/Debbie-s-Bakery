import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireAdmin();
    const { searchParams } = new URL(request.url);
    const status = searchParams.get("status")?.trim();
    const search = searchParams.get("search")?.trim();
    const date = searchParams.get("date")?.trim();

    const where: Record<string, unknown> = {};
    if (status && status !== "ALL") {
      where.status = status;
    }
    if (date) {
      where.deliveryDate = date;
    }
    if (search) {
      where.OR = [
        { code: { contains: search } },
        { customerName: { contains: search } },
        { customerPhone: { contains: search } },
        { municipality: { contains: search } },
      ];
    }

    const orders = await prisma.order.findMany({
      where,
      include: { items: true },
      orderBy: [{ deliveryDate: "asc" }, { createdAt: "desc" }],
    });

    return NextResponse.json({ orders });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    console.error("GET /api/admin/orders error:", error);
    return NextResponse.json(
      { error: "Error al cargar pedidos." },
      { status: 500 }
    );
  }
}
