import React from "react";
import { buildMetadata } from "@/lib/seo";
import { PageHeading } from "@/components/PageHeading";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { PricelistClient } from "@/components/PricelistClient";

export const metadata = buildMetadata({
  title: "Прайс и спецификация | N7 CONSTRUCTION",
  description:
    "Сводная таблица каталога N7 CONSTRUCTION: покрытия, падел-корты PD001–PD008 и прожекторы N7 TITAN, VEKTOR, KRON, KORT. Выгрузка CSV и запрос КП.",
  path: "/pricelist",
});

export default function PricelistPage() {
  return (
    <section className="py-10 sm:py-14">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ name: "Прайс", path: "/pricelist" }]} />

        <PageHeading eyebrow="Для проекта" title="Прайс и спецификация" description="Найдите нужные позиции, сравните параметры и выгрузите текущую выборку в CSV." aside="CSV · Запрос КП" />

        <PricelistClient />
      </div>
    </section>
  );
}
