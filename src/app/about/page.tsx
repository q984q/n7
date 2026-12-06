import React from "react";
import { buildMetadata } from "@/lib/seo";
import { InformationPageIntro } from "@/components/InformationPageIntro";
import { LeadCaptureSection } from "@/components/LeadCaptureSection";
import { AboutSection, CompareSection } from "@/components/SulunurSections";

export const metadata = buildMetadata({
  title: "О компании | N7 CONSTRUCTION",
  description: "Помогаем подобрать спортивные покрытия, падел-корты и освещение для объектов в Казахстане.",
  path: "/about",
});

export default function Page() {
  return (
    <>
      <InformationPageIntro title="О компании" description="Помогаем подобрать спортивные покрытия, падел-корты и освещение для объектов в Казахстане." path="/about" />
      <AboutSection />
      <CompareSection />
      <LeadCaptureSection source="Страница: О компании" />
    </>
  );
}
