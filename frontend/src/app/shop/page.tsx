"use client";

import Footer from "@/components/shared/Footer";
import PageHeader from "@/components/shared/PageHeader";
import ProductGridSection from "@/components/home/ProductGridSection";
import { Product } from "@/components/home/ProductCard";
import { useCatalog } from "@/lib/useCatalog";

export default function ShopPage() {
  const { items: products, status } = useCatalog<Product>("products");

  return (
    <main className="min-h-screen overflow-hidden bg-surface text-[#1a1a1a]">
      <PageHeader
        eyebrow="Full menu"
        title="All our creations"
        subtitle="Every cake we bake, in one place. Pick your favorite and we'll take care of the rest."
      />

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <ProductGridSection showHeading={false} products={products} status={status} />
        <Footer />
      </div>
    </main>
  );
}
