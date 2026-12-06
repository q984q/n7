import React from "react";
import { buildMetadata } from "@/lib/seo";
import { InformationPageIntro } from "@/components/InformationPageIntro";
import { LeadCaptureSection } from "@/components/LeadCaptureSection";
import { ProjectsSection } from "@/components/SulunurSections";

export const metadata = buildMetadata({
  title: "Примеры решений | N7 CONSTRUCTION",
  description: "Идеи применения продукции для спортивных объектов. Изображения иллюстративны и не являются портфолио выполненных проектов.",
  path: "/projects",
});

export default function Page() {
  return (
    <>
      <InformationPageIntro title="Примеры решений" description="Идеи применения продукции для спортивных объектов. Изображения иллюстративны и не являются портфолио выполненных проектов." path="/projects" />
      <ProjectsSection />
      <LeadCaptureSection source="Страница: Примеры решений" />
    </>
  );
}
