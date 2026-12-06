import React from "react";
import { buildMetadata } from "@/lib/seo";
import { InformationPageIntro } from "@/components/InformationPageIntro";
import { LeadCaptureSection } from "@/components/LeadCaptureSection";
import { SolutionsSection, TechSection } from "@/components/SulunurSections";
import { SurfaceXRayLab } from "@/components/SurfaceXRayLab";

export const metadata = buildMetadata({
  title: "Решения для спорта | N7 CONSTRUCTION",
  description: "Покрытия, корты и освещение для разных видов спорта и пространств. Подберите направление под вашу задачу.",
  path: "/solutions",
});

export default function Page() {
  return (
    <>
      <InformationPageIntro title="Решения для спорта" description="Покрытия, корты и освещение для разных видов спорта и пространств. Подберите направление под вашу задачу." path="/solutions" />
      <SolutionsSection />
      <SurfaceXRayLab />
      <TechSection />
      <LeadCaptureSection source="Страница: Решения для спорта" />
    </>
  );
}
