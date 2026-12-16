import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { roundCurrency } from "@/lib/business-rules";
import {
  buildBakeryToCustomerMessage,
  buildWhatsappLink,
} from "@/lib/whatsapp";
import {
  sendOrderStatusCustomerEmail,
  type EmailSendResult,
} from "@/lib/email";

const UpdateOrderSchema = z.object({
  status: z
    .enum([
      "PENDING",
      "ACCEPTED",
      "IN_PREPARATION",
      "OUT_FOR_DELIVERY",
      "DELIVERED",
      "REJECTED",
    ])
    .optional(),
  finalTotal: z.number().min(0).max(10000).nullable().optional(),
  depositReceived: z.boolean().optional(),
  adminNotes: z.string().max(1000).nullable().optional(),
  rejectionReason: z.string().max(500).nullable().optional(),
});

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;

    const order = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!order) {
      return NextResponse.json(
        { error: "Pedido no encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({ order });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Error al obtener el pedido." },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await requireAdmin();
    const { id } = await params;
    const body = await request.json();
    const parsed = UpdateOrderSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos al actualizar pedido." },
        { status: 400 }
      );
    }

    const existing = await prisma.order.findUnique({
      where: { id },
      include: { items: true },
    });

    if (!existing) {
      return NextResponse.json(
        { error: "Pedido no encontrado." },
        { status: 404 }
      );
    }

    const settings = await prisma.businessSettings.findUnique({
      where: { id: "default" },
    });
    const depositPercentage = settings?.depositPercentage ?? 50;

    const data = parsed.data;
    const nextFinalTotal =
      data.finalTotal !== undefined ? data.finalTotal : existing.finalTotal;

    const effectiveTotal =
      typeof nextFinalTotal === "number" && nextFinalTotal > 0
        ? nextFinalTotal
        : existing.totalEstimated;

    const nextDepositAmount = existing.requiresDeposit
      ? roundCurrency((effectiveTotal * depositPercentage) / 100)
      : 0;

    let nextDepositReceivedAt = existing.depositReceivedAt;
    if (data.depositReceived !== undefined) {
      nextDepositReceivedAt = data.depositReceived ? new Date() : null;
    }

    if (
      data.status === "REJECTED" &&
      !(data.rejectionReason ?? existing.rejectionReason)?.trim()
    ) {
      return NextResponse.json(
        { error: "Debes indicar un motivo al rechazar un pedido." },
        { status: 400 }
      );
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        status: data.status ?? existing.status,
        finalTotal: nextFinalTotal,
        depositAmount: nextDepositAmount,
        depositReceived:
          data.depositReceived !== undefined
            ? data.depositReceived
            : existing.depositReceived,
        depositReceivedAt: nextDepositReceivedAt,
        adminNotes:
          data.adminNotes !== undefined ? data.adminNotes : existing.adminNotes,
        rejectionReason:
          data.rejectionReason !== undefined
            ? data.rejectionReason
            : existing.rejectionReason,
      },
      include: { items: true },
    });

    const bankInfo = {
      bankName: settings?.bankName ?? "Banco Agrícola",
      bankAccountType: settings?.bankAccountType ?? "Cuenta de Ahorros",
      bankAccountNumber: settings?.bankAccountNumber ?? "Pendiente",
      bankAccountHolder: settings?.bankAccountHolder ?? "Debbie's Bakery",
    };
    const whatsappPhone = settings?.whatsappPhone ?? "50370000000";

    const whatsappMessage = buildBakeryToCustomerMessage({
      order: updated,
      status: updated.status,
      ...bankInfo,
    });

    const customerWhatsappUrl = buildWhatsappLink(
      updated.customerPhone,
      whatsappMessage
    );

    const statusChanged = updated.status !== existing.status;
    let emailNotification: EmailSendResult = {
      attempted: false,
      sent: false,
      skippedReason: "STATUS_NOT_NOTIFIABLE",
    };

    if (statusChanged) {
      emailNotification = await sendOrderStatusCustomerEmail({
        order: updated,
        status: updated.status,
        bankInfo,
        whatsappPhone,
      });
    }

    return NextResponse.json({
      order: updated,
      customerWhatsappUrl,
      emailNotification,
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    console.error("PATCH /api/admin/orders/[id] error:", error);
    return NextResponse.json(
      { error: "Error al actualizar el pedido." },
      { status: 500 }
    );
  }
}
