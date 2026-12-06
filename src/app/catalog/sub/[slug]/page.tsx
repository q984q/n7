import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { PRODUCTS } from "@/data/products";
import { SUBCATEGORIES, getSubcategoryBySlug } from "@/data/subcategories";
import { readCms, applyProductOverrides } from "@/lib/cms";
import { buildMetadata, getItemListSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogIntro } from "@/components/CatalogIntro";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { LeadCaptureSection } from "@/components/LeadCaptureSection";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return SUBCATEGORIES.map((s) => ({ slug: s.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const sub = getSubcategoryBySlug(slug);
  if (!sub) return {};
  return buildMetadata({
    title: sub.seoTitle,
    description: sub.seoDescription,
    path: `/catalog/sub/${sub.slug}`,
    image: sub.image,
  });
}

export default async function SubcategoryPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const sub = getSubcategoryBySlug(slug);
  if (!sub) notFound();

  const db = await readCms();
  const items = applyProductOverrides(PRODUCTS, db.productOverrides, db.customProducts).filter((product) => product.subcategory === sub.slug);

  return (
    <>
      <JsonLd data={getItemListSchema(items, sub.name)} />

      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { name: "Каталог", path: "/catalog" },
              {
                name: sub.parentLabel,
                path: `/catalog/category/${sub.parentCategory}`,
              },
              { name: sub.shortName, path: `/catalog/sub/${sub.slug}` },
            ]}
          />

          <CatalogIntro title={sub.name} description={sub.description} image={sub.image} count={items.length} metrics={sub.keyMetrics} />

          <CatalogBrowser
            key={sub.slug}
            initialCategory={sub.parentCategory}
            initialSubcategory={sub.slug}
          />
        </div>
      </section>

      <LeadCaptureSection source={`Подкатегория: ${sub.name}`} />
    </>
  );
}
