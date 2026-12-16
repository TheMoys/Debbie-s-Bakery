import nodemailer from "nodemailer";
import {
  formatUSD,
  safeJsonParse,
  type CustomCakeSelection,
  type ProductTopping,
} from "./constants";
import { buildWhatsappLink } from "./whatsapp";

export interface EmailSendResult {
  attempted: boolean;
  sent: boolean;
  skippedReason?:
    | "SMTP_NOT_CONFIGURED"
    | "NO_CUSTOMER_EMAIL"
    | "STATUS_NOT_NOTIFIABLE";
  error?: string;
}

export interface EmailOrderItem {
  itemType: string;
  name: string;
  quantity: number;
  lineTotal: number;
  isQuoteOnly: boolean;
  variantLabel?: string | null;
  toppingsJson?: string | null;
  cakeConfigJson?: string | null;
  notes?: string | null;
}

export interface EmailOrderPayload {
  id: string;
  code: string;
  status: string;
  customerName: string;
  customerPhone: string;
  customerEmail?: string | null;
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
  customerNotes?: string | null;
  rejectionReason?: string | null;
  items: EmailOrderItem[];
}

export interface BankTransferInfo {
  bankName: string;
  bankAccountType: string;
  bankAccountNumber: string;
  bankAccountHolder: string;
}

export type NotifiableCustomerStatus =
  | "ACCEPTED"
  | "REJECTED"
  | "OUT_FOR_DELIVERY";

export function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

export function getSiteBaseUrl(): string {
  const configured = process.env.NEXT_PUBLIC_SITE_URL?.trim();
  if (configured) {
    return configured.replace(/\/+$/, "");
  }
  const vercelUrl = process.env.VERCEL_URL?.trim();
  if (vercelUrl) {
    return `https://${vercelUrl.replace(/^https?:\/\//, "").replace(/\/+$/, "")}`;
  }
  return "http://localhost:3000";
}

function getGmailCredentials(): {
  user: string;
  pass: string;
  adminEmail: string;
} | null {
  const user = (process.env.GMAIL_USER || "deb.bakery23@gmail.com").trim();
  const pass = (process.env.GMAIL_APP_PASSWORD || "").replace(/\s+/g, "");
  const adminEmail = (
    process.env.ADMIN_NOTIFICATION_EMAIL ||
    user ||
    "deb.bakery23@gmail.com"
  ).trim();

  if (!user || !pass) {
    return null;
  }
  return { user, pass, adminEmail };
}

function createGmailTransporter(user: string, pass: string) {
  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
}

function renderItemsHtml(items: EmailOrderItem[]): string {
  return items
    .map((item) => {
      const toppings = item.toppingsJson
        ? safeJsonParse<ProductTopping[]>(item.toppingsJson, [])
        : [];
      const cakeCfg =
        item.itemType === "CUSTOM_CAKE" && item.cakeConfigJson
          ? safeJsonParse<CustomCakeSelection | null>(item.cakeConfigJson, null)
          : null;

      const sublines: string[] = [];
      if (item.variantLabel) {
        sublines.push(`Presentación: ${escapeHtml(item.variantLabel)}`);
      }
      if (toppings.length > 0) {
        sublines.push(
          `Toppings: ${toppings.map((t) => escapeHtml(t.label)).join(", ")}`
        );
      }
      if (cakeCfg) {
        sublines.push(
          `Capas: ${escapeHtml(cakeCfg.sizeName)} · ${escapeHtml(
            cakeCfg.spongeName
          )} · ${cakeCfg.fillingNames.map(escapeHtml).join(" + ")} · ${escapeHtml(
            cakeCfg.frostingName
          )}`
        );
        if (cakeCfg.dedication) {
          sublines.push(`Dedicatoria: &ldquo;${escapeHtml(cakeCfg.dedication)}&rdquo;`);
        }
        if (cakeCfg.decorationNotes) {
          sublines.push(`Decoración: ${escapeHtml(cakeCfg.decorationNotes)}`);
        }
      }
      if (item.notes) {
        sublines.push(`Nota: ${escapeHtml(item.notes)}`);
      }

      const priceText = item.isQuoteOnly
        ? `${formatUSD(item.lineTotal)} (est.)`
        : formatUSD(item.lineTotal);

      return `
        <tr>
          <td style="padding:10px 0;border-bottom:1px solid #E6DFF3;vertical-align:top;">
            <div style="font-weight:700;color:#3B2854;font-size:14px;">
              ${item.quantity}× ${escapeHtml(item.name)}
            </div>
            ${
              sublines.length > 0
                ? `<div style="color:#5E5272;font-size:12px;line-height:1.5;margin-top:3px;">${sublines.join(
                    "<br/>"
                  )}</div>`
                : ""
            }
          </td>
          <td style="padding:10px 0 10px 12px;border-bottom:1px solid #E6DFF3;text-align:right;vertical-align:top;font-weight:700;color:#3B2854;font-size:14px;white-space:nowrap;">
            ${priceText}
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderItemsText(items: EmailOrderItem[]): string {
  return items
    .map((item) => {
      const parts = [
        `- ${item.quantity}x ${item.name}${
          item.variantLabel ? ` (${item.variantLabel})` : ""
        } — ${formatUSD(item.lineTotal)}`,
      ];
      if (item.itemType === "CUSTOM_CAKE" && item.cakeConfigJson) {
        const cfg = safeJsonParse<CustomCakeSelection | null>(
          item.cakeConfigJson,
          null
        );
        if (cfg) {
          parts.push(
            `  Capas: ${cfg.sizeName} | ${cfg.spongeName} | ${cfg.fillingNames.join(
              " + "
            )} | ${cfg.frostingName}`
          );
          if (cfg.dedication) parts.push(`  Dedicatoria: "${cfg.dedication}"`);
          if (cfg.decorationNotes)
            parts.push(`  Decoración: ${cfg.decorationNotes}`);
        }
      }
      if (item.notes) parts.push(`  Nota: ${item.notes}`);
      return parts.join("\n");
    })
    .join("\n");
}

function wrapBrandEmail(params: {
  eyebrow: string;
  heading: string;
  bodyHtml: string;
}): string {
  return `<!DOCTYPE html>
<html lang="es">
<head><meta charset="utf-8" /></head>
<body style="margin:0;padding:24px 12px;background-color:#F7F5EE;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;color:#261B38;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:600px;margin:0 auto;background-color:#FFFFFF;border-radius:20px;overflow:hidden;border:1px solid #E6DFF3;">
    <tr>
      <td style="background-color:#3B2854;padding:24px 28px;border-bottom:3px solid #E6B561;">
        <div style="font-size:11px;font-weight:700;letter-spacing:1.5px;text-transform:uppercase;color:#E6B561;">
          ${escapeHtml(params.eyebrow)}
        </div>
        <h1 style="margin:6px 0 0;font-family:Georgia,'Times New Roman',serif;font-size:24px;line-height:1.25;color:#F7F5EE;">
          ${escapeHtml(params.heading)}
        </h1>
      </td>
    </tr>
    <tr>
      <td style="padding:26px 28px;font-size:14px;line-height:1.6;color:#261B38;">
        ${params.bodyHtml}
      </td>
    </tr>
    <tr>
      <td style="background-color:#F7F5EE;padding:16px 28px;border-top:1px solid #E6DFF3;font-size:12px;color:#5E5272;text-align:center;">
        Debbie's Bakery · Repostería artesanal bajo encargo · San Salvador, El Salvador
      </td>
    </tr>
  </table>
</body>
</html>`;
}

export function buildNewOrderAdminEmailContent(order: EmailOrderPayload): {
  subject: string;
  html: string;
  text: string;
} {
  const baseUrl = getSiteBaseUrl();
  const adminUrl = `${baseUrl}/admin`;
  const zoneLabel =
    order.deliveryZone === "AMSS"
      ? `AMSS (${order.municipality}) — Envío gratis`
      : `Fuera del AMSS (${order.municipality}) — Envío ${formatUSD(order.shippingFee)}`;

  const subject = `Nuevo encargo ${order.code} — ${order.customerName} (${formatUSD(
    order.totalEstimated
  )})`;

  const bodyHtml = `
    <p style="margin:0 0 16px;">Entró una nueva solicitud de encargo en <strong>Debbie's Bakery</strong> lista para tu revisión.</p>
    <div style="background-color:#F7F5EE;border:1px solid #E6DFF3;border-radius:14px;padding:16px;margin-bottom:18px;">
      <div style="font-size:13px;margin-bottom:6px;"><strong>Código:</strong> ${escapeHtml(order.code)}</div>
      <div style="font-size:13px;margin-bottom:6px;"><strong>Cliente:</strong> ${escapeHtml(order.customerName)} · ${escapeHtml(order.customerPhone)}${
    order.customerEmail ? ` · ${escapeHtml(order.customerEmail)}` : ""
  }</div>
      <div style="font-size:13px;margin-bottom:6px;"><strong>Entrega:</strong> ${escapeHtml(order.deliveryDate)} (${escapeHtml(order.deliveryTimeSlot)})</div>
      <div style="font-size:13px;margin-bottom:6px;"><strong>Zona:</strong> ${escapeHtml(zoneLabel)}</div>
      <div style="font-size:13px;"><strong>Dirección:</strong> ${escapeHtml(order.deliveryAddress)}${
    order.deliveryReference
      ? ` <span style="color:#5E5272;">(Ref: ${escapeHtml(order.deliveryReference)})</span>`
      : ""
  }</div>
      ${
        order.customerNotes
          ? `<div style="font-size:13px;margin-top:8px;padding-top:8px;border-top:1px solid #E6DFF3;"><strong>Notas del cliente:</strong> ${escapeHtml(
              order.customerNotes
            )}</div>`
          : ""
      }
    </div>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin-bottom:16px;">
      ${renderItemsHtml(order.items)}
      <tr>
        <td style="padding:12px 0 4px;font-weight:700;color:#3B2854;">Total estimado</td>
        <td style="padding:12px 0 4px;text-align:right;font-weight:700;font-size:18px;color:#3B2854;">${formatUSD(
          order.totalEstimated
        )}</td>
      </tr>
    </table>

    ${
      order.requiresDeposit
        ? `<div style="background-color:#E6DFF3;border:1px solid #A89BCB;border-radius:12px;padding:12px 14px;font-size:13px;color:#3B2854;margin-bottom:20px;">
            <strong>Aplica anticipo del 50%:</strong> ${formatUSD(order.depositAmount)} al aceptar el pedido.
          </div>`
        : ""
    }

    <div style="text-align:center;margin-top:20px;">
      <a href="${adminUrl}" style="display:inline-block;background-color:#5B4B8A;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:12px 26px;border-radius:999px;">
        Revisar y aceptar en el Panel Admin
      </a>
    </div>
  `;

  const text = [
    `Nuevo encargo en Debbie's Bakery: ${order.code}`,
    `Cliente: ${order.customerName} (${order.customerPhone})`,
    order.customerEmail ? `Correo: ${order.customerEmail}` : "",
    `Entrega: ${order.deliveryDate} · ${order.deliveryTimeSlot}`,
    `Zona: ${zoneLabel}`,
    `Dirección: ${order.deliveryAddress}${
      order.deliveryReference ? ` (Ref: ${order.deliveryReference})` : ""
    }`,
    "",
    "Productos:",
    renderItemsText(order.items),
    "",
    `Total estimado: ${formatUSD(order.totalEstimated)}`,
    order.requiresDeposit
      ? `Anticipo 50% al aceptar: ${formatUSD(order.depositAmount)}`
      : "",
    "",
    `Revisar pedido: ${adminUrl}`,
  ]
    .filter(Boolean)
    .join("\n");

  return {
    subject,
    html: wrapBrandEmail({
      eyebrow: "Nuevo Pedido Recibido",
      heading: `Encargo ${order.code}`,
      bodyHtml,
    }),
    text,
  };
}

export function buildOrderStatusCustomerEmailContent(params: {
  order: EmailOrderPayload;
  status: NotifiableCustomerStatus;
  bankInfo: BankTransferInfo;
  whatsappPhone: string;
}): {
  subject: string;
  html: string;
  text: string;
} {
  const { order, status, bankInfo, whatsappPhone } = params;
  const baseUrl = getSiteBaseUrl();
  const trackUrl = `${baseUrl}/seguimiento?code=${encodeURIComponent(order.code)}`;
  const effectiveTotal = order.finalTotal ?? order.totalEstimated;
  const waHref = buildWhatsappLink(
    whatsappPhone,
    `Hola Debbie's Bakery, les escribo por mi pedido ${order.code}.`
  );

  if (status === "ACCEPTED") {
    const subject = `¡Tu pedido ${order.code} fue aceptado! — Debbie's Bakery`;
    const bodyHtml = `
      <p style="margin:0 0 14px;">¡Hola <strong>${escapeHtml(order.customerName)}</strong>!</p>
      <p style="margin:0 0 18px;">Buenas noticias: aceptamos tu encargo <strong>${escapeHtml(
        order.code
      )}</strong> para el <strong>${escapeHtml(order.deliveryDate)}</strong> (${escapeHtml(
      order.deliveryTimeSlot
    )}).</p>

      <div style="background-color:#F7F5EE;border:1px solid #E6DFF3;border-radius:14px;padding:16px;margin-bottom:18px;">
        <div style="font-size:13px;margin-bottom:6px;"><strong>Entrega en:</strong> ${escapeHtml(
          order.municipality
        )} · ${escapeHtml(order.deliveryAddress)}</div>
        <div style="font-size:15px;"><strong>Total confirmado:</strong> ${formatUSD(
          effectiveTotal
        )}</div>
      </div>

      ${
        order.requiresDeposit
          ? `<div style="background-color:#E6DFF3;border:1px solid #A89BCB;border-radius:14px;padding:16px;margin-bottom:18px;color:#3B2854;">
              <div style="font-weight:700;font-size:15px;margin-bottom:8px;">
                Anticipo del 50% requerido: ${formatUSD(order.depositAmount)}
              </div>
              <div style="font-size:13px;line-height:1.6;">
                Realiza la transferencia a la siguiente cuenta y envíanos tu comprobante por WhatsApp:<br/>
                <strong>Banco:</strong> ${escapeHtml(bankInfo.bankName)}<br/>
                <strong>Tipo:</strong> ${escapeHtml(bankInfo.bankAccountType)}<br/>
                <strong>Cuenta:</strong> ${escapeHtml(bankInfo.bankAccountNumber)}<br/>
                <strong>Titular:</strong> ${escapeHtml(bankInfo.bankAccountHolder)}
              </div>
            </div>`
          : `<p style="margin:0 0 18px;font-size:13px;color:#5E5272;">Te avisaremos por correo y en el seguimiento cuando tu pedido esté en camino.</p>`
      }

      <div style="text-align:center;margin-top:20px;">
        <a href="${trackUrl}" style="display:inline-block;background-color:#5B4B8A;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:12px 24px;border-radius:999px;margin:4px;">
          Ver estado de mi pedido
        </a>
        <a href="${waHref}" style="display:inline-block;background-color:#3B2854;color:#F7F5EE;text-decoration:none;font-weight:700;font-size:14px;padding:12px 24px;border-radius:999px;margin:4px;">
          Escribir por WhatsApp
        </a>
      </div>
    `;

    const text = [
      `¡Hola ${order.customerName}!`,
      `Tu pedido ${order.code} para el ${order.deliveryDate} (${order.deliveryTimeSlot}) fue ACEPTADO.`,
      `Total confirmado: ${formatUSD(effectiveTotal)}`,
      order.requiresDeposit
        ? [
            "",
            `Para confirmar la preparación requerimos el 50% de anticipo: ${formatUSD(
              order.depositAmount
            )}`,
            `Banco: ${bankInfo.bankName}`,
            `Tipo: ${bankInfo.bankAccountType}`,
            `Cuenta: ${bankInfo.bankAccountNumber}`,
            `Titular: ${bankInfo.bankAccountHolder}`,
            `Envíanos el comprobante por WhatsApp: ${waHref}`,
          ].join("\n")
        : "",
      "",
      `Seguimiento en línea: ${trackUrl}`,
    ]
      .filter(Boolean)
      .join("\n");

    return {
      subject,
      html: wrapBrandEmail({
        eyebrow: "Pedido Confirmado",
        heading: "¡Tu encargo fue aceptado!",
        bodyHtml,
      }),
      text,
    };
  }

  if (status === "REJECTED") {
    const reasonText =
      order.rejectionReason?.trim() ||
      "No contamos con disponibilidad en la fecha solicitada.";
    const subject = `Actualización sobre tu solicitud ${order.code} — Debbie's Bakery`;
    const bodyHtml = `
      <p style="margin:0 0 14px;">Hola <strong>${escapeHtml(order.customerName)}</strong>,</p>
      <p style="margin:0 0 16px;">Revisamos tu solicitud <strong>${escapeHtml(
        order.code
      )}</strong> para el ${escapeHtml(
      order.deliveryDate
    )}, pero lamentablemente no podremos tomarla en esta ocasión.</p>
      <div style="background-color:#FFF1F2;border:1px solid #FECDD3;border-radius:14px;padding:14px 16px;color:#881337;margin-bottom:18px;">
        <strong>Motivo:</strong> ${escapeHtml(reasonText)}
      </div>
      <p style="margin:0 0 18px;font-size:13px;color:#5E5272;">Si deseas reprogramar para otra fecha u opción, escríbenos por WhatsApp y con gusto te ayudamos.</p>
      <div style="text-align:center;">
        <a href="${waHref}" style="display:inline-block;background-color:#5B4B8A;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:12px 24px;border-radius:999px;">
          Contactar por WhatsApp
        </a>
      </div>
    `;

    const text = [
      `Hola ${order.customerName},`,
      `No pudimos tomar tu solicitud ${order.code} para el ${order.deliveryDate}.`,
      `Motivo: ${reasonText}`,
      `Escríbenos por WhatsApp si deseas reprogramar: ${waHref}`,
    ].join("\n");

    return {
      subject,
      html: wrapBrandEmail({
        eyebrow: "Actualización de Pedido",
        heading: `Solicitud ${order.code}`,
        bodyHtml,
      }),
      text,
    };
  }

  // OUT_FOR_DELIVERY
  const subject = `¡Tu pedido ${order.code} va en camino! — Debbie's Bakery`;
  const bodyHtml = `
    <p style="margin:0 0 14px;">¡Hola <strong>${escapeHtml(order.customerName)}</strong>!</p>
    <p style="margin:0 0 18px;">Tu pedido <strong>${escapeHtml(
      order.code
    )}</strong> de <strong>Debbie's Bakery</strong> ya salió y va en camino hacia:</p>
    <div style="background-color:#F7F5EE;border:1px solid #E6DFF3;border-radius:14px;padding:16px;margin-bottom:18px;">
      <strong>${escapeHtml(order.municipality)}</strong><br/>
      ${escapeHtml(order.deliveryAddress)}
    </div>
    <p style="margin:0 0 18px;font-size:13px;color:#5E5272;">¡Esperamos que disfrutes muchísimo tus postres!</p>
    <div style="text-align:center;">
      <a href="${trackUrl}" style="display:inline-block;background-color:#5B4B8A;color:#FFFFFF;text-decoration:none;font-weight:700;font-size:14px;padding:12px 24px;border-radius:999px;">
        Ver detalle del pedido
      </a>
    </div>
  `;

  const text = [
    `¡Hola ${order.customerName}!`,
    `Tu pedido ${order.code} de Debbie's Bakery ya va en camino hacia ${order.deliveryAddress} (${order.municipality}).`,
    `Ver estado: ${trackUrl}`,
  ].join("\n");

  return {
    subject,
    html: wrapBrandEmail({
      eyebrow: "Entrega en Camino",
      heading: `Pedido ${order.code} en camino`,
      bodyHtml,
    }),
    text,
  };
}

export async function sendNewOrderAdminEmail(
  order: EmailOrderPayload
): Promise<EmailSendResult> {
  const creds = getGmailCredentials();
  if (!creds) {
    return {
      attempted: false,
      sent: false,
      skippedReason: "SMTP_NOT_CONFIGURED",
    };
  }

  try {
    const transporter = createGmailTransporter(creds.user, creds.pass);
    const content = buildNewOrderAdminEmailContent(order);
    await transporter.sendMail({
      from: `"Debbie's Bakery" <${creds.user}>`,
      to: creds.adminEmail,
      replyTo: order.customerEmail || undefined,
      subject: content.subject,
      html: content.html,
      text: content.text,
    });
    return { attempted: true, sent: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("sendNewOrderAdminEmail error:", message);
    return { attempted: true, sent: false, error: message };
  }
}

export async function sendOrderStatusCustomerEmail(params: {
  order: EmailOrderPayload;
  status: string;
  bankInfo: BankTransferInfo;
  whatsappPhone: string;
}): Promise<EmailSendResult> {
  const { order, status, bankInfo, whatsappPhone } = params;

  if (
    status !== "ACCEPTED" &&
    status !== "REJECTED" &&
    status !== "OUT_FOR_DELIVERY"
  ) {
    return {
      attempted: false,
      sent: false,
      skippedReason: "STATUS_NOT_NOTIFIABLE",
    };
  }

  const customerEmail = order.customerEmail?.trim();
  if (!customerEmail) {
    return {
      attempted: false,
      sent: false,
      skippedReason: "NO_CUSTOMER_EMAIL",
    };
  }

  const creds = getGmailCredentials();
  if (!creds) {
    return {
      attempted: false,
      sent: false,
      skippedReason: "SMTP_NOT_CONFIGURED",
    };
  }

  try {
    const transporter = createGmailTransporter(creds.user, creds.pass);
    const content = buildOrderStatusCustomerEmailContent({
      order,
      status,
      bankInfo,
      whatsappPhone,
    });
    await transporter.sendMail({
      from: `"Debbie's Bakery" <${creds.user}>`,
      to: customerEmail,
      subject: content.subject,
      html: content.html,
      text: content.text,
    });
    return { attempted: true, sent: true };
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error("sendOrderStatusCustomerEmail error:", message);
    return { attempted: true, sent: false, error: message };
  }
}
