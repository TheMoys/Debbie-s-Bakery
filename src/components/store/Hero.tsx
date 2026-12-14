"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Sparkles } from "lucide-react";
import BlurText from "@/components/reactbits/BlurText";
import RotatingText from "@/components/reactbits/RotatingText";
import CircularText from "@/components/reactbits/CircularText";
import ShinyText from "@/components/reactbits/ShinyText";
import TiltedCard from "@/components/reactbits/TiltedCard";
import Magnet from "@/components/reactbits/Magnet";

export function Hero() {
  return (
    <section className="relative bg-bakery-paper overflow-hidden border-b border-brand-lilac/40">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 right-0 w-[520px] h-[520px] rounded-full bg-brand-lilac-soft/70 blur-3xl opacity-60"
      />

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Columna Editorial Izquierda */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-plum text-brand-cream text-xs font-semibold tracking-wide shadow-sm border border-brand-gold/40">
              <Sparkles
                aria-hidden="true"
                className="w-3.5 h-3.5 text-brand-gold shrink-0"
              />
              <ShinyText
                text="Horneado bajo encargo · San Salvador"
                color="#F7F5EE"
                shineColor="#E6B561"
                speed={3.2}
                className="text-xs font-semibold"
              />
            </div>

            <div className="space-y-1.5">
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.75rem] font-bold text-brand-plum leading-[1.08] tracking-tight">
                <BlurText
                  as="span"
                  text="Repostería artesanal"
                  animateBy="words"
                  delay={70}
                  direction="top"
                  trigger="load"
                  className="font-display font-bold text-brand-plum"
                />
                <span className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1.5">
                  <span className="italic font-semibold text-brand-purple">
                    siempre
                  </span>
                  <RotatingText
                    texts={[
                      "inolvidable",
                      "a tu medida",
                      "recién horneada",
                      "con alma",
                    ]}
                    effect="slide"
                    mainClassName="inline-flex px-4 py-0.5 rounded-2xl bg-brand-plum text-brand-gold italic font-display shadow-sm"
                    rotationInterval={2800}
                  />
                </span>
              </h1>
            </div>

            <p className="text-base sm:text-lg text-brand-muted leading-relaxed max-w-xl">
              Elige postres de temporada o diseña tu pastel por capas sin pagar
              en línea. Revisamos agenda y confirmamos tu encargo por WhatsApp.
            </p>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-1">
              <Magnet padding={24} magnetStrength={4} maxOffset={6}>
                <Link
                  href="#catalogo"
                  className="w-full sm:w-auto min-h-[50px] px-7 inline-flex items-center justify-center gap-2 rounded-full bg-brand-purple text-white text-sm font-semibold shadow-soft hover:bg-brand-plum active:scale-[0.98] transition-all"
                >
                  Explorar catálogo
                  <ArrowRight aria-hidden="true" className="w-4 h-4" />
                </Link>
              </Magnet>

              <Magnet padding={24} magnetStrength={4} maxOffset={6}>
                <Link
                  href="#constructor-pastel"
                  className="w-full sm:w-auto min-h-[50px] px-7 inline-flex items-center justify-center gap-2 rounded-full bg-white text-brand-plum border border-brand-purple/45 hover:bg-brand-lilac-soft/60 active:scale-[0.98] text-sm font-semibold transition-all shadow-sm"
                >
                  Armar mi pastel
                </Link>
              </Magnet>
            </div>

            <div className="pt-4 border-t border-brand-lilac/60 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs sm:text-sm font-semibold text-brand-plum">
              <span>Envío gratis en el AMSS</span>
              <span aria-hidden="true" className="text-amber-800">
                ✦
              </span>
              <span>Mínimo 48 horas antes</span>
              <span aria-hidden="true" className="text-amber-800">
                ✦
              </span>
              <span>50% anticipo en pasteles</span>
            </div>
          </div>

          {/* Columna Escaparate Fotográfico 3D */}
          <div className="lg:col-span-6 relative px-1 sm:px-4">
            <div className="relative h-[340px] sm:h-[430px] lg:h-[470px] w-full">
              <TiltedCard
                imageSrc="/images/hero-bakery.jpg"
                altText="Mesa artesanal de Debbie's Bakery con pastel decorado, roles de canela y pie de manzana"
                containerWidth="100%"
                containerHeight="100%"
                imageWidth="100%"
                imageHeight="100%"
                rotateAmplitude={7}
                scaleOnHover={1.02}
                glare={0.18}
                radius="28px"
                showTooltip={false}
                shadow={0.35}
                className="border-2 border-brand-gold/50 shadow-soft"
              />

              {/* Sello circular giratorio con logo real */}
              <div className="hidden sm:flex absolute -top-5 -left-2 z-20 w-[132px] h-[132px] rounded-full bg-brand-cream/95 border border-brand-gold/60 shadow-soft items-center justify-center">
                <CircularText
                  text="DEBBIE'S BAKERY • HECHO A MANO • SAN SALVADOR • "
                  size={128}
                  fontSize={9}
                  fontWeight={700}
                  color="#3B2854"
                  spinDuration={22}
                  onHover="slowDown"
                />
                <img
                  src="/images/logo.jpeg"
                  alt="Sello Debbie's Bakery"
                  className="absolute w-14 h-14 rounded-full object-cover border-2 border-brand-gold shadow-sm pointer-events-none"
                />
              </div>

              {/* Tarjeta flotante Favorito de la casa */}
              <Link
                href="#catalogo"
                className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-72 z-20 bg-brand-cream/95 backdrop-blur-md rounded-2xl p-3 border border-brand-gold/60 shadow-soft flex items-center gap-3 hover:-translate-y-0.5 transition-transform"
              >
                <img
                  src="/images/products/roles-canela.jpg"
                  alt="Roles de canela"
                  className="w-14 h-14 rounded-xl object-cover border border-brand-lilac/50 shrink-0"
                />
                <div className="min-w-0 flex-1">
                  <span className="text-xs font-bold uppercase tracking-wider text-brand-purple block">
                    Favorito de la casa
                  </span>
                  <p className="font-display font-bold text-brand-plum text-base leading-tight truncate">
                    Roles de canela
                  </p>
                  <p className="text-xs font-semibold text-brand-muted tabular-nums">
                    $2.75 c/u · Cajas de 4, 6, 8 y 12
                  </p>
                </div>
                <ArrowRight
                  aria-hidden="true"
                  className="w-4 h-4 text-brand-purple shrink-0"
                />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
