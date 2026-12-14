"use client";

import React from "react";
import ClickSpark from "@/components/reactbits/ClickSpark";

export function StoreSparkWrapper({ children }: { children: React.ReactNode }) {
  return (
    <ClickSpark
      sparkColor={["#E6B561", "#5B4B8A", "#A89BCB"]}
      shape="star"
      sparkCount={8}
      sparkSize={9}
      sparkRadius={22}
      duration={420}
    >
      {children}
    </ClickSpark>
  );
}
