import {
  AMSS_MUNICIPALITIES,
  DELIVERY_TIME_SLOTS,
  formatUSD,
} from "./constants";

// El Salvador is always UTC-6 (no daylight saving time)
const SV_OFFSET_MS = -6 * 60 * 60 * 1000;

function getSlotStartHour(timeSlot: string): number {
  if (timeSlot.startsWith("9:00 AM")) return 9;
  if (timeSlot.startsWith("12:00 PM")) return 12;
  if (timeSlot.startsWith("3:00 PM")) return 15;
  return 9;
}

export function getElSalvadorNow(nowMs = Date.now()): Date {
  return new Date(nowMs + SV_OFFSET_MS);
}

export function getMinDeliveryDateStr(minLeadTimeHours = 48): string {
  const minTargetSv = new Date(
    Date.now() + minLeadTimeHours * 60 * 60 * 1000 + SV_OFFSET_MS
  );
  // If minTargetSv falls after the last slot starts (15:00), bump to next day for smoother UX
  const year = minTargetSv.getUTCFullYear();
  const month = String(minTargetSv.getUTCMonth() + 1).padStart(2, "0");
  const day = String(minTargetSv.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function getDeliveryInstantUtcMs(
  dateStr: string,
  timeSlot: string
): number | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateStr);
  if (!match) return null;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const startHour = getSlotStartHour(timeSlot);

  // Convert El Salvador wall-clock (UTC-6) to UTC milliseconds
  return Date.UTC(year, month - 1, day, startHour + 6, 0, 0, 0);
}

export function validateDeliverySchedule(params: {
  deliveryDate: string;
  deliveryTimeSlot: string;
  minLeadTimeHours: number;
  blockedDates: string[];
  nowMs?: number;
}): { valid: true } | { valid: false; error: string } {
  const {
    deliveryDate,
    deliveryTimeSlot,
    minLeadTimeHours,
    blockedDates,
    nowMs = Date.now(),
  } = params;

  if (!/^\d{4}-\d{2}-\d{2}$/.test(deliveryDate)) {
    return { valid: false, error: "Formato de fecha de entrega inválido." };
  }

  if (
    !DELIVERY_TIME_SLOTS.includes(
      deliveryTimeSlot as (typeof DELIVERY_TIME_SLOTS)[number]
    )
  ) {
    return { valid: false, error: "Franja horaria de entrega inválida." };
  }

  if (blockedDates.includes(deliveryDate)) {
    return {
      valid: false,
      error:
        "La fecha seleccionada está bloqueada en la agenda de Debbie's Bakery. Por favor elige otro día.",
    };
  }

  const deliveryUtcMs = getDeliveryInstantUtcMs(deliveryDate, deliveryTimeSlot);
  if (deliveryUtcMs === null) {
    return { valid: false, error: "Fecha de entrega inválida." };
  }

  const diffHours = (deliveryUtcMs - nowMs) / (1000 * 60 * 60);
  if (diffHours < minLeadTimeHours) {
    return {
      valid: false,
      error: `Los encargos requieren al menos ${minLeadTimeHours} horas de anticipación (hora de El Salvador).`,
    };
  }

  return { valid: true };
}

export function isAmssMunicipality(municipality: string): boolean {
  return AMSS_MUNICIPALITIES.includes(
    municipality as (typeof AMSS_MUNICIPALITIES)[number]
  );
}

export function calculateShippingFee(
  deliveryZone: "AMSS" | "OUTSIDE_AMSS",
  outsideFee: number
): number {
  return deliveryZone === "AMSS" ? 0 : roundCurrency(outsideFee);
}

export function calculateDepositRequirement(params: {
  subtotalEstimated: number;
  shippingFee: number;
  hasCustomCake: boolean;
  hasQuoteItems: boolean;
  largeOrderThreshold: number;
  depositPercentage: number;
  finalTotal?: number | null;
}): {
  requiresDeposit: boolean;
  depositAmount: number;
  reason: string | null;
} {
  const {
    subtotalEstimated,
    shippingFee,
    hasCustomCake,
    hasQuoteItems,
    largeOrderThreshold,
    depositPercentage,
    finalTotal,
  } = params;

  const baseTotal =
    typeof finalTotal === "number" && finalTotal > 0
      ? finalTotal
      : subtotalEstimated + shippingFee;

  const isLargeOrder = subtotalEstimated >= largeOrderThreshold;
  const requiresDeposit = hasCustomCake || hasQuoteItems || isLargeOrder;

  if (!requiresDeposit) {
    return { requiresDeposit: false, depositAmount: 0, reason: null };
  }

  const reasons: string[] = [];
  if (hasCustomCake) reasons.push("incluye pastel personalizado");
  if (hasQuoteItems) reasons.push("incluye productos a cotizar");
  if (isLargeOrder)
    reasons.push(`supera ${formatUSD(largeOrderThreshold)} en subtotal`);

  const depositAmount = roundCurrency((baseTotal * depositPercentage) / 100);
  return {
    requiresDeposit: true,
    depositAmount,
    reason: `Anticipo del ${depositPercentage}% requerido (${reasons.join(", ")}).`,
  };
}

export function roundCurrency(value: number): number {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

export function generateOrderCode(): string {
  const svNow = getElSalvadorNow();
  const year = svNow.getUTCFullYear();
  const alphabet = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let suffix = "";
  for (let i = 0; i < 4; i++) {
    suffix += alphabet[Math.floor(Math.random() * alphabet.length)];
  }
  return `DB-${year}-${suffix}`;
}
