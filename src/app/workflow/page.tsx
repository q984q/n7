import React from "react";
import { buildMetadata } from "@/lib/seo";
import { InformationPageIntro } from "@/components/InformationPageIntro";
import { LeadCaptureSection } from "@/components/LeadCaptureSection";
import { WorkflowSection } from "@/components/SulunurSections";
import { FaqSection } from "@/components/WorkAndFaq";

export const metadata = buildMetadata({
  title: "Как мы работаем | N7 CONSTRUCTION",
  description: "От подбора продукции и расчёта до поставки. Возможности монтажа и обслуживания уточняются под проект.",
  path: "/workflow",
});

export default function Page() {
  return (
    <>
      <InformationPageIntro title="Как мы работаем" description="От подбора продукции и расчёта до поставки. Возможности монтажа и обслуживания уточняются под проект." path="/workflow" />
      <WorkflowSection />
      <FaqSection white />
      <LeadCaptureSection source="Страница: Как мы работаем" />
    </>
  );
}
