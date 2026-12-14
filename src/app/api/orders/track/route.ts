import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const code = searchParams.get("code")?.trim().toUpperCase();

    if (!code) {
      return NextResponse.json(
        { error: "Ingresa un código de pedido para consultar." },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { code },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json(
        { error: "No encontramos ningún pedido con ese código." },
        { status: 404 }
      );
    }

    // Sanitize: omit adminNotes and bank account details
    return NextResponse.json({
      order: {
        code: order.code,
        status: order.status,
        customerName: order.customerName,
        deliveryZone: order.deliveryZone,
        municipality: order.municipality,
        deliveryAddress: order.deliveryAddress,
        deliveryDate: order.deliveryDate,
        deliveryTimeSlot: order.deliveryTimeSlot,
        subtotalEstimated: order.subtotalEstimated,
        shippingFee: order.shippingFee,
        totalEstimated: order.totalEstimated,
        finalTotal: order.finalTotal,
        hasQuoteItems: order.hasQuoteItems,
        requiresDeposit: order.requiresDeposit,
        depositAmount: order.depositAmount,
        depositReceived: order.depositReceived,
        rejectionReason: order.rejectionReason,
        createdAt: order.createdAt,
        items: order.items,
      },
    });
  } catch (error) {
    console.error("GET /api/orders/track error:", error);
    return NextResponse.json(
      { error: "Error al consultar el estado del pedido." },
      { status: 500 }
    );
  }
}
