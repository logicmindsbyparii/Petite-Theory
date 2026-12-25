import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Gift hampers",
  description: "Handcrafted gift hampers with chocolates, brownies and cookies from Petite थियोरी, Surat.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
