import { formatUSD, safeJsonParse, type CustomCakeSelection } from "./constants";

export function normalizeWhatsappPhone(rawPhone: string): string {
  const digits = rawPhone.replace(/\D/g, "");
  if (digits.length === 8) {
    return `503${digits}`;
  }
  return digits;
}

export function buildWhatsappLink(phone: string, message: string): string {
  const normalized = normalizeWhatsappPhone(phone);
  return `https://wa.me/${normalized}?text=${encodeURIComponent(message)}`;
}

export interface WhatsappOrderSummary {
  code: string;
  customerName: string;
  customerPhone: string;
  deliveryZone: string;
  municipality: string;
  deliveryAddress: string;
  deliveryReference?: string | null;
  deliveryDate: string;
  deliveryTimeSlot: string;
  subtotalEstimated: number;
  shippingFee: number;
  totalEstimated: number;
  finalTotal?: number | null;
  hasQuoteItems: boolean;
  requiresDeposit: boolean;
  depositAmount: number;
  rejectionReason?: string | null;
  items: Array<{
    itemType: string;
    name: string;
    quantity: number;
    lineTotal: number;
    isQuoteOnly: boolean;
    variantLabel?: string | null;
    toppingsJson?: string | null;
    cakeConfigJson?: string | null;
    notes?: string | null;
  }>;
}

function formatOrderItemsForMessage(items: WhatsappOrderSummary["items"]): string {
  return items
    .map((item) => {
      const parts: string[] = [
        `• ${item.quantity}x ${item.name}${
          item.variantLabel ? ` (${item.variantLabel})` : ""
        }`,
      ];
      if (item.toppingsJson) {
        const toppings = safeJsonParse<Array<{ label: string }>>(
          item.toppingsJson,
          []
        );
        if (toppings.length > 0) {
          parts.push(`  Toppings: ${toppings.map((t) => t.label).join(", ")}`);
        }
      }
      if (item.itemType === "CUSTOM_CAKE" && item.cakeConfigJson) {
        const cfg = safeJsonParse<CustomCakeSelection | null>(
          item.cakeConfigJson,
          null
        );
        if (cfg) {
          parts.push(
            `  Capas: ${cfg.sizeName} | Bizcocho: ${cfg.spongeName} | Relleno: ${cfg.fillingNames.join(" + ")} | Cobertura: ${cfg.frostingName}`
          );
          if (cfg.dedication) {
            parts.push(`  Dedicatoria: "${cfg.dedication}"`);
          }
          if (cfg.decorationNotes) {
            parts.push(`  Decoración: ${cfg.decorationNotes}`);
          }
        }
      }
      if (item.notes) {
        parts.push(`  Nota: ${item.notes}`);
      }
      parts.push(
        `  ${item.isQuoteOnly ? `Est. ${formatUSD(item.lineTotal)} (a cotizar)` : formatUSD(item.lineTotal)}`
      );
      return parts.join("\n");
    })
    .join("\n");
}

export function buildCustomerToBakeryMessage(order: WhatsappOrderSummary): string {
  const zoneLabel =
    order.deliveryZone === "AMSS"
      ? `AMSS (${order.municipality}) - Envío gratis`
      : `Fuera del AMSS (${order.municipality}) - Envío ${formatUSD(order.shippingFee)}`;

  const lines = [
    `¡Hola Debbie's Bakery! Acabo de enviar mi solicitud de encargo:`,
    ``,
    `Código: *${order.code}*`,
    `Cliente: ${order.customerName} (${order.customerPhone})`,
    `Entrega: ${order.deliveryDate} · ${order.deliveryTimeSlot}`,
    `Zona: ${zoneLabel}`,
    `Dirección: ${order.deliveryAddress}${order.deliveryReference ? ` (Ref: ${order.deliveryReference})` : ""}`,
    ``,
    `*Detalle:*`,
    formatOrderItemsForMessage(order.items),
    ``,
    `Total estimado: *${formatUSD(order.totalEstimated)}*${order.hasQuoteItems ? " (sujeto a confirmación)" : ""}`,
  ];

  if (order.requiresDeposit) {
    lines.push(
      `Anticipo del 50% al aprobarse: *${formatUSD(order.depositAmount)}*`
    );
  }

  lines.push(``, `Quedo pendiente de su confirmación. ¡Gracias!`);
  return lines.join("\n");
}

export function buildBakeryToCustomerMessage(params: {
  order: WhatsappOrderSummary;
  status: string;
  bankName: string;
  bankAccountType: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
}): string {
  const {
    order,
    status,
    bankName,
    bankAccountType,
    bankAccountNumber,
    bankAccountHolder,
  } = params;

  const effectiveTotal = order.finalTotal ?? order.totalEstimated;

  if (status === "REJECTED") {
    return [
      `Hola ${order.customerName}, te saludamos de *Debbie's Bakery* 💜`,
      ``,
      `Revisamos tu solicitud *${order.code}* para el ${order.deliveryDate}, pero lamentablemente no podremos tomarla en esta ocasión.`,
      order.rejectionReason ? `Motivo: ${order.rejectionReason}` : "",
      ``,
      `Si deseas reprogramar para otra fecha, con gusto te atendemos por aquí.`,
    ]
      .filter(Boolean)
      .join("\n");
  }

  if (status === "OUT_FOR_DELIVERY") {
    return [
      `¡Hola ${order.customerName}! 🧁 Tu pedido *${order.code}* de *Debbie's Bakery* ya va en camino hacia ${order.deliveryAddress}.`,
      `¡Esperamos que lo disfrutes muchísimo!`,
    ].join("\n");
  }

  if (status === "DELIVERED") {
    return [
      `¡Gracias por tu pedido *${order.code}*, ${order.customerName}! 💜`,
      `Esperamos que hayas disfrutado tus postres de *Debbie's Bakery*. ¡Estamos a la orden!`,
    ].join("\n");
  }

  const lines = [
    `¡Hola ${order.customerName}! Te saludamos de *Debbie's Bakery* 💜`,
    ``,
    `¡Buenas noticias! Tu pedido *${order.code}* para el *${order.deliveryDate}* (${order.deliveryTimeSlot}) ha sido *ACEPTADO*.`,
    ``,
    `Total confirmado: *${formatUSD(effectiveTotal)}* (incluye envío ${order.shippingFee === 0 ? "gratis AMSS" : formatUSD(order.shippingFee)}).`,
  ];

  if (order.requiresDeposit) {
    lines.push(
      ``,
      `Para confirmar la preparación requerimos el *50% de anticipo*: *${formatUSD(order.depositAmount)}*`,
      `*Datos para transferencia:*`,
      `• Banco: ${bankName}`,
      `• Tipo: ${bankAccountType}`,
      `• Cuenta: ${bankAccountNumber}`,
      `• Titular: ${bankAccountHolder}`,
      ``,
      `Por favor envíanos el comprobante por este chat cuando realices la transferencia.`
    );
  } else {
    lines.push(
      ``,
      `¡Te avisaremos cuando estemos en preparación y en camino!`
    );
  }

  return lines.join("\n");
}
