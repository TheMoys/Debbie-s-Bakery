import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import {
  AMSS_MUNICIPALITIES,
  safeJsonParse,
  type ProductTopping,
  type ProductVariant,
} from "@/lib/constants";
import {
  calculateDepositRequirement,
  calculateShippingFee,
  generateOrderCode,
  roundCurrency,
  validateDeliverySchedule,
} from "@/lib/business-rules";
import {
  buildCustomerToBakeryMessage,
  buildWhatsappLink,
} from "@/lib/whatsapp";
import { sendNewOrderAdminEmail } from "@/lib/email";

const CatalogCartItemSchema = z.object({
  itemType: z.literal("CATALOG"),
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(100),
  variantId: z.string().optional().nullable(),
  toppingIds: z.array(z.string()).max(10).optional().default([]),
  notes: z.string().max(400).optional().nullable(),
});

const CustomCakeCartItemSchema = z.object({
  itemType: z.literal("CUSTOM_CAKE"),
  quantity: z.number().int().min(1).max(20),
  sizeId: z.string().min(1),
  spongeId: z.string().min(1),
  fillingIds: z.array(z.string()).min(1).max(2),
  frostingId: z.string().min(1),
  dedication: z.string().max(120).optional().default(""),
  decorationNotes: z.string().max(500).optional().default(""),
  referenceImageUrl: z.string().max(500).optional().nullable(),
});

const CreateOrderSchema = z.object({
  customerName: z.string().trim().min(2, "Ingresa tu nombre completo.").max(120),
  customerPhone: z
    .string()
    .trim()
    .min(8, "Ingresa un teléfono o WhatsApp válido.")
    .max(30),
  customerEmail: z
    .string()
    .trim()
    .email("Correo electrónico inválido.")
    .optional()
    .or(z.literal("")),
  deliveryZone: z.enum(["AMSS", "OUTSIDE_AMSS"]),
  municipality: z.string().trim().min(2, "Indica el municipio o ciudad.").max(80),
  deliveryAddress: z
    .string()
    .trim()
    .min(6, "Ingresa la dirección exacta de entrega.")
    .max(300),
  deliveryReference: z.string().trim().max(250).optional().or(z.literal("")),
  deliveryDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  deliveryTimeSlot: z.string().min(3),
  customerNotes: z.string().trim().max(500).optional().or(z.literal("")),
  items: z
    .array(z.discriminatedUnion("itemType", [CatalogCartItemSchema, CustomCakeCartItemSchema]))
    .min(1, "Tu pedido debe incluir al menos un producto o pastel."),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const parsed = CreateOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          error: parsed.error.issues[0]?.message || "Datos del pedido inválidos.",
          issues: parsed.error.issues,
        },
        { status: 400 }
      );
    }

    const input = parsed.data;
    const settingsRow = await prisma.businessSettings.findUnique({
      where: { id: "default" },
    });

    const settings = {
      whatsappPhone: settingsRow?.whatsappPhone ?? "50370000000",
      largeOrderThreshold: settingsRow?.largeOrderThreshold ?? 40,
      depositPercentage: settingsRow?.depositPercentage ?? 50,
      outsideAmssShippingFee: settingsRow?.outsideAmssShippingFee ?? 3,
      minLeadTimeHours: settingsRow?.minLeadTimeHours ?? 48,
      blockedDates: safeJsonParse<string[]>(settingsRow?.blockedDatesJson, []),
    };

    const scheduleCheck = validateDeliverySchedule({
      deliveryDate: input.deliveryDate,
      deliveryTimeSlot: input.deliveryTimeSlot,
      minLeadTimeHours: settings.minLeadTimeHours,
      blockedDates: settings.blockedDates,
    });

    if (!scheduleCheck.valid) {
      return NextResponse.json({ error: scheduleCheck.error }, { status: 400 });
    }

    if (
      input.deliveryZone === "AMSS" &&
      !AMSS_MUNICIPALITIES.includes(
        input.municipality as (typeof AMSS_MUNICIPALITIES)[number]
      )
    ) {
      return NextResponse.json(
        {
          error:
            "El municipio seleccionado no pertenece al Área Metropolitana de San Salvador (AMSS).",
        },
        { status: 400 }
      );
    }

    const [products, cakeOptions] = await Promise.all([
      prisma.product.findMany({ where: { isAvailable: true } }),
      prisma.cakeOption.findMany({ where: { isAvailable: true } }),
    ]);

    const productMap = new Map(products.map((p) => [p.id, p]));
    const cakeOptionMap = new Map(cakeOptions.map((o) => [o.id, o]));

    let subtotalEstimated = 0;
    let hasCustomCake = false;
    let hasQuoteItems = false;

    const preparedItems: Array<{
      itemType: "CATALOG" | "CUSTOM_CAKE";
      productId: string | null;
      name: string;
      quantity: number;
      unitPrice: number;
      lineTotal: number;
      isQuoteOnly: boolean;
      variantLabel: string | null;
      toppingsJson: string;
      cakeConfigJson: string | null;
      referenceImageUrl: string | null;
      notes: string | null;
    }> = [];

    for (const rawItem of input.items) {
      if (rawItem.itemType === "CATALOG") {
        const product = productMap.get(rawItem.productId);
        if (!product) {
          return NextResponse.json(
            {
              error:
                "Uno de los productos seleccionados ya no está disponible.",
            },
            { status: 400 }
          );
        }

        const variants = safeJsonParse<ProductVariant[]>(product.variantsJson, []);
        const toppings = safeJsonParse<ProductTopping[]>(product.toppingsJson, []);

        let unitPrice = product.basePrice;
        let variantLabel: string | null = null;

        if (variants.length > 0) {
          const chosen =
            variants.find((v) => v.id === rawItem.variantId) ??
            variants.find((v) => v.isDefault) ??
            variants[0];
          unitPrice = chosen.price;
          variantLabel = chosen.label;
        }

        const selectedToppings = toppings.filter((t) =>
          rawItem.toppingIds.includes(t.id)
        );
        const toppingsDelta = selectedToppings.reduce(
          (acc, t) => acc + t.priceDelta,
          0
        );

        unitPrice = roundCurrency(unitPrice + toppingsDelta);
        const lineTotal = roundCurrency(unitPrice * rawItem.quantity);
        subtotalEstimated = roundCurrency(subtotalEstimated + lineTotal);
        if (product.isQuoteOnly) hasQuoteItems = true;

        preparedItems.push({
          itemType: "CATALOG",
          productId: product.id,
          name: product.name,
          quantity: rawItem.quantity,
          unitPrice,
          lineTotal,
          isQuoteOnly: product.isQuoteOnly,
          variantLabel,
          toppingsJson: JSON.stringify(selectedToppings),
          cakeConfigJson: null,
          referenceImageUrl: null,
          notes: rawItem.notes?.trim() || null,
        });
      } else {
        hasCustomCake = true;
        const size = cakeOptionMap.get(rawItem.sizeId);
        const sponge = cakeOptionMap.get(rawItem.spongeId);
        const frosting = cakeOptionMap.get(rawItem.frostingId);
        const fillings = rawItem.fillingIds
          .map((fid) => cakeOptionMap.get(fid))
          .filter((f): f is NonNullable<typeof f> => Boolean(f && f.group === "FILLING"));

        if (
          !size ||
          size.group !== "SIZE" ||
          !sponge ||
          sponge.group !== "SPONGE" ||
          !frosting ||
          frosting.group !== "FROSTING" ||
          fillings.length === 0
        ) {
          return NextResponse.json(
            {
              error:
                "Alguna opción seleccionada en tu pastel personalizado ya no está disponible.",
            },
            { status: 400 }
          );
        }

        const fillingsDelta = fillings.reduce((acc, f) => acc + f.priceDelta, 0);
        const unitPrice = roundCurrency(
          size.priceDelta + sponge.priceDelta + fillingsDelta + frosting.priceDelta
        );
        const lineTotal = roundCurrency(unitPrice * rawItem.quantity);
        subtotalEstimated = roundCurrency(subtotalEstimated + lineTotal);

        const cakeConfig = {
          sizeId: size.id,
          sizeName: size.name,
          servings: size.servings,
          spongeId: sponge.id,
          spongeName: sponge.name,
          fillingIds: fillings.map((f) => f.id),
          fillingNames: fillings.map((f) => f.name),
          frostingId: frosting.id,
          frostingName: frosting.name,
          dedication: rawItem.dedication.trim(),
          decorationNotes: rawItem.decorationNotes.trim(),
          referenceImageUrl: rawItem.referenceImageUrl || null,
        };

        preparedItems.push({
          itemType: "CUSTOM_CAKE",
          productId: null,
          name: `Pastel personalizado (${size.name})`,
          quantity: rawItem.quantity,
          unitPrice,
          lineTotal,
          isQuoteOnly: false,
          variantLabel: size.servings || size.name,
          toppingsJson: "[]",
          cakeConfigJson: JSON.stringify(cakeConfig),
          referenceImageUrl: rawItem.referenceImageUrl || null,
          notes: rawItem.dedication.trim()
            ? `Dedicatoria: ${rawItem.dedication.trim()}`
            : null,
        });
      }
    }

    const shippingFee = calculateShippingFee(
      input.deliveryZone,
      settings.outsideAmssShippingFee
    );
    const totalEstimated = roundCurrency(subtotalEstimated + shippingFee);

    const deposit = calculateDepositRequirement({
      subtotalEstimated,
      shippingFee,
      hasCustomCake,
      hasQuoteItems,
      largeOrderThreshold: settings.largeOrderThreshold,
      depositPercentage: settings.depositPercentage,
    });

    // Generate unique order code
    let code = generateOrderCode();
    for (let i = 0; i < 5; i++) {
      const existing = await prisma.order.findUnique({ where: { code } });
      if (!existing) break;
      code = generateOrderCode();
    }

    const created = await prisma.order.create({
      data: {
        code,
        status: "PENDING",
        customerName: input.customerName,
        customerPhone: input.customerPhone,
        customerEmail: input.customerEmail || null,
        deliveryZone: input.deliveryZone,
        municipality: input.municipality,
        deliveryAddress: input.deliveryAddress,
        deliveryReference: input.deliveryReference || null,
        deliveryDate: input.deliveryDate,
        deliveryTimeSlot: input.deliveryTimeSlot,
        subtotalEstimated,
        shippingFee,
        totalEstimated,
        hasQuoteItems,
        requiresDeposit: deposit.requiresDeposit,
        depositAmount: deposit.depositAmount,
        customerNotes: input.customerNotes || null,
        items: {
          create: preparedItems,
        },
      },
      include: { items: true },
    });

    const whatsappMessage = buildCustomerToBakeryMessage(created);
    const whatsappUrl = buildWhatsappLink(
      settings.whatsappPhone,
      whatsappMessage
    );

    const emailNotification = await sendNewOrderAdminEmail(created);

    return NextResponse.json(
      {
        order: {
          id: created.id,
          code: created.code,
          status: created.status,
          deliveryZone: created.deliveryZone,
          municipality: created.municipality,
          deliveryDate: created.deliveryDate,
          deliveryTimeSlot: created.deliveryTimeSlot,
          subtotalEstimated: created.subtotalEstimated,
          shippingFee: created.shippingFee,
          totalEstimated: created.totalEstimated,
          hasQuoteItems: created.hasQuoteItems,
          requiresDeposit: created.requiresDeposit,
          depositAmount: created.depositAmount,
          items: created.items,
        },
        whatsappUrl,
        emailNotification,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST /api/orders error:", error);
    return NextResponse.json(
      { error: "Ocurrió un error al registrar tu pedido." },
      { status: 500 }
    );
  }
}
