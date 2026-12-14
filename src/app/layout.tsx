import type { Metadata } from "next";
import { Playfair_Display, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";
import { CartProvider } from "@/context/CartContext";
import { MotionProvider } from "@/components/store/MotionProvider";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  style: ["normal", "italic"],
  variable: "--font-display",
  display: "swap",
});

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Debbie's Bakery | Repostería Artesanal bajo Encargo en San Salvador",
  description:
    "Pasteles personalizados por capas y postres artesanales de temporada en San Salvador, El Salvador. Solicita tu encargo en línea sin complicaciones.",
  other: {
    "page-type": "place",
    "site-kind": "other",
    "page-kind": "place",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      data-type="place"
      className={`${playfair.variable} ${jakarta.variable}`}
    >
      <body className="font-sans antialiased bg-brand-cream text-brand-ink min-h-screen flex flex-col">
        <MotionProvider>
          <CartProvider>{children}</CartProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
