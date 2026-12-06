import React from "react";
import { PRODUCTS } from "@/data/products";
import { readCms, applyProductOverrides } from "@/lib/cms";
import { buildMetadata, getItemListSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { PageHeading } from "@/components/PageHeading";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { LeadCaptureSection } from "@/components/LeadCaptureSection";

export const metadata = buildMetadata({
  title:
    "Каталог спортивных покрытий, падел-кортов и LED-прожекторов | N7 CONSTRUCTION",
  description:
    "Каталог N7 CONSTRUCTION: рулонный ПВХ, спортивный паркет, модульные покрытия, беговые дорожки, падел-корты PD001–PD008 и прожекторы N7 TITAN, VEKTOR, KRON и KORT с доставкой по Казахстану.",
  path: "/catalog",
});

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; sport?: string }>;
}) {
  const db = await readCms();
  const products = applyProductOverrides(PRODUCTS, db.productOverrides, db.customProducts);
  const query = await searchParams;
  const initialQuery = typeof query?.q === "string" ? query.q : "";
  const initialSport =
    typeof query?.sport === "string" ? query.sport : "all";

  return (
    <>
      <JsonLd data={getItemListSchema(products, "Каталог N7 CONSTRUCTION")} />

      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs items={[{ name: "Каталог", path: "/catalog" }]} />

          <PageHeading eyebrow="Продукция N7" title="Каталог" description="Выберите покрытие, падел-корт или освещение для вашего объекта. Используйте поиск и фильтры для подбора." aside={`${products.length} позиций`} />

          <CatalogBrowser
            key={`${initialQuery}::${initialSport}`}
            initialQuery={initialQuery}
            initialSport={initialSport}
          />
        </div>
      </section>

      <LeadCaptureSection source="Страница каталога" />
    </>
  );
}
