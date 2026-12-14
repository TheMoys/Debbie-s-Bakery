import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          plum: "#3B2854",
          purple: "#5B4B8A",
          lilac: "#A89BCB",
          "lilac-soft": "#E6DFF3",
          cream: "#F7F5EE",
          gold: "#E6B561",
          "gold-dark": "#B7832B",
          ink: "#261B38",
          muted: "#5E5272",
        },
      },
      fontFamily: {
        display: ["var(--font-display)", "Georgia", "serif"],
        sans: ["var(--font-sans)", "system-ui", "sans-serif"],
      },
      boxShadow: {
        soft: "0 8px 30px -10px rgba(59, 40, 84, 0.12)",
        card: "0 4px 20px -6px rgba(59, 40, 84, 0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
