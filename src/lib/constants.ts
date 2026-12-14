export const AMSS_MUNICIPALITIES = [
  "San Salvador",
  "Santa Tecla",
  "Antiguo Cuscatlán",
  "Soyapango",
  "Mejicanos",
  "Apopa",
  "Ilopango",
  "Delgado",
  "Cuscatancingo",
  "Ayutuxtepeque",
  "San Marcos",
  "Nejapa",
  "San Martín",
  "Tonacatepeque",
] as const;

export const DELIVERY_TIME_SLOTS = [
  "9:00 AM - 12:00 PM",
  "12:00 PM - 3:00 PM",
  "3:00 PM - 6:00 PM",
] as const;

export const PRODUCT_CATEGORIES = [
  "Todos",
  "Pies y Cheesecakes",
  "Roles y Panadería",
  "Galletas y Alfajores",
  "Cupcakes",
] as const;

export type OrderStatus =
  | "PENDING"
  | "ACCEPTED"
  | "IN_PREPARATION"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "REJECTED";

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; description: string; badgeClass: string; stepIndex: number }
> = {
  PENDING: {
    label: "Pendiente de revisión",
    description: "Debbie está revisando tu encargo y disponibilidad de agenda.",
    badgeClass: "bg-amber-100 text-amber-900 border-amber-300",
    stepIndex: 0,
  },
  ACCEPTED: {
    label: "Aceptado",
    description: "Tu pedido fue aprobado. Si aplica anticipo del 50%, puedes realizar la transferencia.",
    badgeClass: "bg-brand-lilac-soft text-brand-plum border-brand-lilac",
    stepIndex: 1,
  },
  IN_PREPARATION: {
    label: "En preparación",
    description: "Estamos horneando y preparando tus postres con todo cariño.",
    badgeClass: "bg-sky-100 text-sky-900 border-sky-300",
    stepIndex: 2,
  },
  OUT_FOR_DELIVERY: {
    label: "En camino",
    description: "Tu pedido salió hacia la dirección indicada.",
    badgeClass: "bg-indigo-100 text-indigo-900 border-indigo-300",
    stepIndex: 3,
  },
  DELIVERED: {
    label: "Entregado",
    description: "¡Pedido entregado! Gracias por elegir Debbie's Bakery.",
    badgeClass: "bg-emerald-100 text-emerald-900 border-emerald-300",
    stepIndex: 4,
  },
  REJECTED: {
    label: "No aceptado",
    description: "No pudimos tomar este encargo en la fecha solicitada.",
    badgeClass: "bg-rose-100 text-rose-900 border-rose-300",
    stepIndex: -1,
  },
};

export interface ProductVariant {
  id: string;
  label: string;
  price: number;
  isDefault?: boolean;
}

export interface ProductTopping {
  id: string;
  label: string;
  priceDelta: number;
  tier: "standard" | "premium";
}

export interface ProductDTO {
  id: string;
  slug: string;
  name: string;
  category: string;
  description: string;
  basePrice: number;
  isQuoteOnly: boolean;
  imageUrl: string;
  isSeasonal: boolean;
  isAvailable: boolean;
  sortOrder: number;
  variants: ProductVariant[];
  toppings: ProductTopping[];
  allowsNotes: boolean;
}

export type CakeOptionGroup = "SIZE" | "SPONGE" | "FILLING" | "FROSTING";

export const CAKE_GROUP_LABELS: Record<CakeOptionGroup, string> = {
  SIZE: "Tamaño y porciones",
  SPONGE: "Bizcocho",
  FILLING: "Relleno(s)",
  FROSTING: "Cobertura y acabado",
};

export interface CakeOptionDTO {
  id: string;
  group: CakeOptionGroup;
  name: string;
  description: string;
  priceDelta: number;
  servings: string | null;
  isAvailable: boolean;
  sortOrder: number;
}

export interface CustomCakeSelection {
  sizeId: string;
  sizeName: string;
  servings: string | null;
  spongeId: string;
  spongeName: string;
  fillingIds: string[];
  fillingNames: string[];
  frostingId: string;
  frostingName: string;
  dedication: string;
  decorationNotes: string;
  referenceImageUrl: string | null;
}

export interface PublicBusinessSettings {
  businessName: string;
  whatsappPhone: string;
  largeOrderThreshold: number;
  depositPercentage: number;
  outsideAmssShippingFee: number;
  minLeadTimeHours: number;
  blockedDates: string[];
  orderNoticeText: string;
}

export function formatUSD(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function safeJsonParse<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}
