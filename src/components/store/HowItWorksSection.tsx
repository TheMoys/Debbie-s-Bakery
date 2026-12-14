"use client";

import React from "react";
import Link from "next/link";
import {
  CalendarClock,
  CheckCircle2,
  ClipboardList,
  Landmark,
  MapPin,
  Search,
} from "lucide-react";
import { AMSS_MUNICIPALITIES, formatUSD } from "@/lib/constants";
import SpotlightCard from "@/components/reactbits/SpotlightCard";

export function HowItWorksSection({
  outsideAmssShippingFee = 3,
  minLeadTimeHours = 48,
  largeOrderThreshold = 40,
}: {
  outsideAmssShippingFee?: number;
  minLeadTimeHours?: number;
  largeOrderThreshold?: number;
}) {
  const steps = [
    {
      num: "01",
      icon: ClipboardList,
      title: "Arma tu encargo",
      text: "Elige postres del catálogo y/o personaliza tu pastel por capas sin pasarela de pago.",
    },
    {
      num: "02",
      icon: CalendarClock,
      title: `Elige fecha (+${minLeadTimeHours} h)`,
      text: "Indica tu dirección en San Salvador o alrededores y la franja horaria de entrega.",
    },
    {
      num: "03",
      icon: CheckCircle2,
      title: "Revisión de Debbie",
      text: "Revisamos agenda y te confirmamos el pedido por WhatsApp o en el seguimiento web.",
    },
    {
      num: "04",
      icon: Landmark,
      title: "Anticipo del 50%",
      text: `Para pasteles personalizados o pedidos desde ${formatUSD(largeOrderThreshold)}, se transfiere el 50% al aceptar.`,
    },
  ];

  return (
    <section
      id="como-funciona"
      className="py-16 sm:py-20 bg-white border-b border-brand-lilac/40"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div className="space-y-2 max-w-2xl">
            <span className="text-xs font-bold uppercase tracking-widest text-brand-purple">
              Proceso simple y transparente
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-brand-plum">
              Cómo funcionan{" "}
              <em className="italic font-semibold text-brand-purple">
                nuestros encargos
              </em>
            </h2>
          </div>

          <Link
            href="/seguimiento"
            className="min-h-[44px] px-5 rounded-full bg-brand-cream border border-brand-purple/35 text-brand-plum text-sm font-semibold hover:bg-brand-lilac-soft/70 inline-flex items-center gap-2 self-start md:self-auto transition-colors"
          >
            <Search aria-hidden="true" className="w-4 h-4" />
            ¿Ya pediste? Consultar estado
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {steps.map((item) => {
            const Icon = item.icon;
            return (
              <SpotlightCard
                key={item.title}
                theme="light"
                spotlightColor="rgba(168, 155, 203, 0.30)"
                borderGlow={0.35}
                className="!rounded-3xl !p-6 !bg-brand-cream border border-brand-lilac/60 border-t-4 border-t-brand-gold flex flex-col justify-between space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="font-display italic text-3xl font-bold text-brand-purple tabular-nums">
                    {item.num}
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-brand-lilac-soft text-brand-plum flex items-center justify-center">
                    <Icon aria-hidden="true" className="w-5 h-5" />
                  </div>
                </div>
                <div className="space-y-2">
                  <h3 className="font-display text-xl font-bold text-brand-plum">
                    {item.title}
                  </h3>
                  <p className="text-sm text-brand-muted leading-relaxed">
                    {item.text}
                  </p>
                </div>
              </SpotlightCard>
            );
          })}
        </div>

        <div className="bg-brand-plum text-brand-cream rounded-3xl border border-brand-gold/40 p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center shadow-soft">
          <div className="lg:col-span-5 space-y-2">
            <div className="inline-flex items-center gap-2 text-brand-gold font-semibold text-xs uppercase tracking-wider">
              <MapPin aria-hidden="true" className="w-4 h-4" />
              <span>Cobertura de envíos a domicilio</span>
            </div>
            <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
              Envío gratis en el AMSS · +{formatUSD(outsideAmssShippingFee)} fuera del AMSS
            </h3>
            <p className="text-sm text-brand-lilac-soft/90">
              Entregamos únicamente a domicilio para garantizar que tus postres y
              pasteles lleguen intactos.
            </p>
          </div>
          <div className="lg:col-span-7 flex flex-wrap gap-2">
            {AMSS_MUNICIPALITIES.map((mun) => (
              <span
                key={mun}
                className="px-3 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-medium text-brand-cream"
              >
                {mun}
              </span>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
