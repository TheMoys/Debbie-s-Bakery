"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Menu, Search, ShoppingBag, X } from "lucide-react";
import { useCart } from "@/context/CartContext";
import Magnet from "@/components/reactbits/Magnet";

export function Navbar() {
  const { totalCount, openDrawer } = useCart();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const navLinks = [
    { href: "/#especialidades", label: "Especialidades" },
    { href: "/#catalogo", label: "Catálogo" },
    { href: "/#constructor-pastel", label: "Arma tu Pastel" },
    { href: "/seguimiento", label: "Seguir pedido" },
  ];

  return (
    <header
      className={`sticky top-0 z-40 transition-all duration-200 border-b ${
        scrolled
          ? "bg-brand-cream/95 backdrop-blur-md border-brand-purple/25 shadow-sm"
          : "bg-brand-cream/90 backdrop-blur-sm border-brand-lilac/40"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-4">
        <Link
          href="/"
          className="flex items-center gap-2.5 sm:gap-3 min-h-[44px] min-w-0 group"
          aria-label="Ir al inicio de Debbie's Bakery"
        >
          <img
            src="/images/logo.jpeg"
            alt="Logo Debbie's Bakery"
            className="w-11 h-11 sm:w-12 sm:h-12 rounded-full object-cover border-2 border-brand-gold/80 shadow-sm transition-transform duration-200 group-hover:scale-[1.04] shrink-0"
          />
          <div className="leading-tight min-w-0">
            <span className="font-display italic text-lg sm:text-2xl font-bold text-brand-plum block truncate">
              Debbie&apos;s Bakery
            </span>
            <span className="text-xs font-medium text-brand-muted tracking-wide block truncate">
              San Salvador · Obrador artesanal
            </span>
          </div>
        </Link>

        <nav
          aria-label="Navegación principal"
          className="hidden md:flex items-center gap-7"
        >
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="relative min-h-[44px] inline-flex items-center text-sm font-semibold text-brand-plum hover:text-brand-purple transition-colors after:absolute after:left-0 after:bottom-2 after:h-[2px] after:w-0 after:bg-brand-gold after:transition-all hover:after:w-full"
            >
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-3">
          <Link
            href="/seguimiento"
            className="hidden sm:inline-flex md:hidden items-center justify-center min-h-[44px] px-3 rounded-full text-sm font-semibold text-brand-plum hover:bg-brand-lilac-soft transition-colors"
            aria-label="Seguir pedido"
          >
            <Search aria-hidden="true" className="w-4 h-4 mr-1.5" />
            Seguir
          </Link>

          <Magnet padding={24} magnetStrength={4} maxOffset={6}>
            <button
              type="button"
              onClick={openDrawer}
              aria-label={`Abrir tu encargo (${totalCount} productos)`}
              className="relative inline-flex items-center gap-2 min-h-[44px] px-4 sm:px-5 rounded-full bg-brand-plum text-white text-sm font-semibold shadow-sm hover:bg-brand-purple active:scale-[0.98] transition-all border border-brand-gold/40"
            >
              <ShoppingBag aria-hidden="true" className="w-4 h-4 text-brand-gold" />
              <span className="hidden sm:inline">Tu Encargo</span>
              <span className="inline-flex items-center justify-center min-w-[22px] h-[22px] px-1.5 rounded-full bg-brand-gold text-brand-ink text-xs font-bold tabular-nums">
                {totalCount}
              </span>
            </button>
          </Magnet>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Cerrar menú" : "Abrir menú"}
            aria-expanded={mobileOpen}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-full border border-brand-purple/40 text-brand-plum hover:bg-brand-lilac-soft transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-brand-lilac/40 bg-brand-cream px-4 py-4 space-y-2">
          {navLinks.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              onClick={() => setMobileOpen(false)}
              className="flex items-center min-h-[44px] px-3 rounded-xl text-base font-semibold text-brand-plum hover:bg-brand-lilac-soft transition-colors"
            >
              {link.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
