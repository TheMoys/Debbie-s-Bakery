import React from "react";

interface ScallopDividerProps {
  fill: string;
  bgClass?: string;
  flip?: boolean;
}

export function ScallopDivider({
  fill,
  bgClass = "bg-transparent",
  flip = false,
}: ScallopDividerProps) {
  return (
    <div
      aria-hidden="true"
      className={`w-full overflow-hidden leading-none select-none ${bgClass}`}
    >
      <svg
        viewBox="0 0 1200 44"
        preserveAspectRatio="none"
        className={`block w-full h-7 sm:h-9 ${flip ? "rotate-180" : ""}`}
      >
        <path
          d="M0,44 L0,22 Q30,0 60,22 Q90,44 120,22 Q150,0 180,22 Q210,44 240,22 Q270,0 300,22 Q330,44 360,22 Q390,0 420,22 Q450,44 480,22 Q510,0 540,22 Q570,44 600,22 Q630,0 660,22 Q690,44 720,22 Q750,0 780,22 Q810,44 840,22 Q870,0 900,22 Q930,44 960,22 Q990,0 1020,22 Q1050,44 1080,22 Q1110,0 1140,22 Q1170,44 1200,22 L1200,44 Z"
          fill={fill}
        />
      </svg>
    </div>
  );
}
