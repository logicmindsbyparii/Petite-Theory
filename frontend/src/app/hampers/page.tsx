"use client";

import Footer from "@/components/shared/Footer";
import PageHeader from "@/components/shared/PageHeader";
import HamperGridSection from "@/components/home/HamperGridSection";
import { Hamper } from "@/components/home/HamperCard";
import { FESTIVE } from "@/config/theme";
import { useCatalog } from "@/lib/useCatalog";

export default function HampersPage() {
  const { items: hampers, status } = useCatalog<Hamper>("hampers");

  return (
    <main className="min-h-screen overflow-hidden bg-surface text-[#1a1a1a]">
      <PageHeader
        eyebrow={FESTIVE ? "The Diwali Edit" : "Gift hampers"}
        title={FESTIVE ? "Festive moments, sweeter together" : "Gifts, sweeter together"}
        subtitle={
          FESTIVE
            ? "Celebrate the festival of lights with our handcrafted, premium gift boxes."
            : "Handcrafted, premium gift boxes for every occasion."
        }
      />

      <div className="mx-auto max-w-[1440px] px-5 sm:px-8 lg:px-14">
        <HamperGridSection showHeading={false} hampers={hampers} status={status} />
        <Footer />
      </div>
    </main>
  );
}
