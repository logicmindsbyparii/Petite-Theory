import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Menu",
  description: "Browse and order handcrafted cakes and desserts from Petite थियोरी in Vesu, Surat.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
