import React from "react";
import { buildMetadata } from "@/lib/seo";
import { InformationPageIntro } from "@/components/InformationPageIntro";
import { LeadCaptureSection } from "@/components/LeadCaptureSection";
import { PartnersSection } from "@/components/SulunurSections";

export const metadata = buildMetadata({
  title: "Партнёрам | N7 CONSTRUCTION",
  description: "Обсудим подбор и комплектацию спортивных объектов с архитекторами, дилерами и строительными компаниями.",
  path: "/partners",
});

export default function Page() {
  return (
    <>
      <InformationPageIntro title="Партнёрам" description="Обсудим подбор и комплектацию спортивных объектов с архитекторами, дилерами и строительными компаниями." path="/partners" />
      <PartnersSection />
      <LeadCaptureSection source="Страница: Партнёрам" />
    </>
  );
}
