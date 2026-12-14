import React from "react";
import Link from "next/link";
import { MapPin, Clock, MessageCircle } from "lucide-react";
import { buildWhatsappLink } from "@/lib/whatsapp";

export function Footer({
  whatsappPhone = "50370000000",
}: {
  whatsappPhone?: string;
}) {
  const waHref = buildWhatsappLink(
    whatsappPhone,
    "Hola Debbie's Bakery, tengo una consulta sobre un encargo."
  );

  return (
    <footer className="bg-brand-plum text-white mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <img
              src="/images/logo.jpeg"
              alt="Logo Debbie's Bakery"
              className="w-12 h-12 rounded-full object-cover border-2 border-brand-gold"
            />
            <div>
              <p className="font-display text-xl font-bold">Debbie&apos;s Bakery</p>
              <p className="text-xs text-brand-lilac-soft">
                Repostería artesanal · San Salvador
              </p>
            </div>
          </div>
          <p className="text-sm text-brand-lilac-soft/90 leading-relaxed max-w-sm">
            Horneamos bajo encargo con ingredientes frescos, porciones generosas
            y dedicación en cada detalle.
          </p>
        </div>

        <div className="space-y-3 text-sm">
          <p className="font-semibold text-brand-gold uppercase tracking-wider text-xs">
            Entregas y Horarios
          </p>
          <div className="flex items-start gap-2.5 text-brand-lilac-soft/90">
            <MapPin className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
            <span>
              Envíos a domicilio en San Salvador (Gratis en el AMSS · +$3.00
              fuera del AMSS).
            </span>
          </div>
          <div className="flex items-start gap-2.5 text-brand-lilac-soft/90">
            <Clock className="w-4 h-4 text-brand-gold shrink-0 mt-0.5" />
            <span>
              Solicitudes con al menos 48 horas de anticipación.
            </span>
          </div>
        </div>

        <div className="space-y-3 text-sm">
          <p className="font-semibold text-brand-gold uppercase tracking-wider text-xs">
            Atención y Accesos
          </p>
          <div className="flex flex-col gap-2">
            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 text-white hover:text-brand-gold transition-colors min-h-[36px]"
            >
              <MessageCircle className="w-4 h-4 text-brand-gold" />
              Escribir por WhatsApp
            </a>
            <Link
              href="/seguimiento"
              className="text-brand-lilac-soft hover:text-white transition-colors min-h-[36px] inline-flex items-center"
            >
              Consultar estado de pedido
            </Link>
            <Link
              href="/admin"
              className="text-brand-lilac/80 hover:text-white transition-colors text-xs mt-2 inline-flex items-center min-h-[36px]"
            >
              Panel de administración
            </Link>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-brand-lilac-soft/75">
          <span>
            © {new Date().getFullYear()} Debbie&apos;s Bakery. Todos los derechos
            reservados.
          </span>
          <span>San Salvador, El Salvador · Sin pasarela de pago en línea</span>
        </div>
      </div>
    </footer>
  );
}
