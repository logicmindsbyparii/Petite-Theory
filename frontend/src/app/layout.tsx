import type { Metadata } from "next";
import { Amita, Outfit, Playfair_Display } from "next/font/google";
import { CartProvider } from "@/context/CartContext";
import WhatsAppWidget from "@/components/shared/WhatsAppWidget";
import { SITE_URL } from "@/config/site";
import { FESTIVE } from "@/config/theme";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-playfair",
});
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit" });
const amita = Amita({ subsets: ["latin", "devanagari"], weight: ["400", "700"], variable: "--font-amita", preload: false });

const title = "Petite थियोरी | Minimalist Artisanal Cakes";
const description = "Minimalist treats for every occasion, baked with love and fresh ingredients in Surat.";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: title, template: "%s | Petite थियोरी" },
  description,
  openGraph: {
    type: "website",
    siteName: "Petite थियोरी",
    locale: "en_IN",
    title,
    description,
    images: [{ url: "/cakes/hero-cake-new.jpg", alt: "White frosted cake decorated with fresh flowers" }],
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${playfair.variable} ${outfit.variable} ${amita.variable}`}
      data-theme={FESTIVE ? "diwali" : undefined}
      suppressHydrationWarning
    >
      <body>
        <CartProvider>
          {children}
          <WhatsAppWidget />
        </CartProvider>
      </body>
    </html>
  );
}
