"use client";

import React from "react";
import CurvedLoop from "@/components/reactbits/CurvedLoop";

export function BakeryMarqueeBand() {
  return (
    <section
      aria-label="Especialidades de temporada"
      className="bg-brand-lilac-soft border-b border-brand-lilac/50 overflow-hidden py-3 sm:py-4"
    >
      <CurvedLoop
        marqueeText="PIE DE MANZANA · ROLES DE CANELA · CHEESECAKE ARTESANAL · PASTELES POR CAPAS · GALLETAS · ALFAJORES · ENVÍO GRATIS AMSS"
        shape="wave"
        curveAmount={28}
        speed={1}
        scrollBoost={0.7}
        interactive
        color="#3B2854"
        separator="✦"
        separatorColor="#92400E"
        fontSize={34}
        fontWeight={700}
        className="font-display"
      />
    </section>
  );
}
