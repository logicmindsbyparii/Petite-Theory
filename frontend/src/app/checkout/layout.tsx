import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Checkout",
  description: "Review your order and send it to Petite थियोरी on WhatsApp.",
  robots: { index: false },
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
