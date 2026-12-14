import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { requireAdmin } from "@/lib/auth";
import { safeJsonParse } from "@/lib/constants";

export const dynamic = "force-dynamic";

const UpdateSettingsSchema = z.object({
  businessName: z.string().trim().min(2).max(120).optional(),
  whatsappPhone: z.string().trim().min(8).max(20).optional(),
  bankName: z.string().trim().min(2).max(120).optional(),
  bankAccountType: z.string().trim().min(2).max(120).optional(),
  bankAccountNumber: z.string().trim().min(2).max(120).optional(),
  bankAccountHolder: z.string().trim().min(2).max(120).optional(),
  largeOrderThreshold: z.number().min(1).max(5000).optional(),
  depositPercentage: z.number().int().min(10).max(100).optional(),
  outsideAmssShippingFee: z.number().min(0).max(100).optional(),
  minLeadTimeHours: z.number().int().min(1).max(336).optional(),
  blockedDates: z.array(z.string().regex(/^\d{4}-\d{2}-\d{2}$/)).optional(),
  orderNoticeText: z.string().trim().min(5).max(500).optional(),
});

export async function GET() {
  try {
    await requireAdmin();
    const row = await prisma.businessSettings.findUnique({
      where: { id: "default" },
    });
    if (!row) {
      return NextResponse.json(
        { error: "Configuración no inicializada." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      settings: {
        ...row,
        blockedDates: safeJsonParse<string[]>(row.blockedDatesJson, []),
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "Error al cargar configuración." },
      { status: 500 }
    );
  }
}

export async function PATCH(request: Request) {
  try {
    await requireAdmin();
    const body = await request.json();
    const parsed = UpdateSettingsSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Datos inválidos." },
        { status: 400 }
      );
    }

    const d = parsed.data;
    const updated = await prisma.businessSettings.upsert({
      where: { id: "default" },
      update: {
        ...(d.businessName !== undefined && { businessName: d.businessName }),
        ...(d.whatsappPhone !== undefined && { whatsappPhone: d.whatsappPhone }),
        ...(d.bankName !== undefined && { bankName: d.bankName }),
        ...(d.bankAccountType !== undefined && {
          bankAccountType: d.bankAccountType,
        }),
        ...(d.bankAccountNumber !== undefined && {
          bankAccountNumber: d.bankAccountNumber,
        }),
        ...(d.bankAccountHolder !== undefined && {
          bankAccountHolder: d.bankAccountHolder,
        }),
        ...(d.largeOrderThreshold !== undefined && {
          largeOrderThreshold: d.largeOrderThreshold,
        }),
        ...(d.depositPercentage !== undefined && {
          depositPercentage: d.depositPercentage,
        }),
        ...(d.outsideAmssShippingFee !== undefined && {
          outsideAmssShippingFee: d.outsideAmssShippingFee,
        }),
        ...(d.minLeadTimeHours !== undefined && {
          minLeadTimeHours: d.minLeadTimeHours,
        }),
        ...(d.blockedDates !== undefined && {
          blockedDatesJson: JSON.stringify(d.blockedDates),
        }),
        ...(d.orderNoticeText !== undefined && {
          orderNoticeText: d.orderNoticeText,
        }),
      },
      create: {
        id: "default",
        businessName: d.businessName ?? "Debbie's Bakery",
        whatsappPhone: d.whatsappPhone ?? "50370000000",
        bankName: d.bankName ?? "Banco Agrícola",
        bankAccountType: d.bankAccountType ?? "Cuenta de Ahorros",
        bankAccountNumber: d.bankAccountNumber ?? "0000-0000-0000",
        bankAccountHolder: d.bankAccountHolder ?? "Debbie's Bakery",
        largeOrderThreshold: d.largeOrderThreshold ?? 40,
        depositPercentage: d.depositPercentage ?? 50,
        outsideAmssShippingFee: d.outsideAmssShippingFee ?? 3,
        minLeadTimeHours: d.minLeadTimeHours ?? 48,
        blockedDatesJson: JSON.stringify(d.blockedDates ?? []),
        orderNoticeText:
          d.orderNoticeText ??
          "Todos los encargos requieren mínimo 48 horas de anticipación.",
      },
    });

    return NextResponse.json({
      settings: {
        ...updated,
        blockedDates: safeJsonParse<string[]>(updated.blockedDatesJson, []),
      },
    });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return NextResponse.json({ error: "No autorizado" }, { status: 401 });
    }
    return NextResponse.json(
      { error: "No se pudo guardar la configuración." },
      { status: 500 }
    );
  }
}
