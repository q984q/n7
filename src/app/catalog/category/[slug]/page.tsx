import React from "react";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  CATEGORIES,
  getCategoryBySlug,
  PRODUCTS,
} from "@/data/products";
import { readCms, applyProductOverrides } from "@/lib/cms";
import { buildMetadata, getItemListSchema } from "@/lib/seo";
import { JsonLd } from "@/components/JsonLd";
import { Breadcrumbs } from "@/components/Breadcrumbs";
import { CatalogIntro } from "@/components/CatalogIntro";
import { CatalogBrowser } from "@/components/CatalogBrowser";
import { LeadCaptureSection } from "@/components/LeadCaptureSection";

export const dynamic = "force-dynamic";

export function generateStaticParams() {
  return CATEGORIES.map((c) => ({ slug: c.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) return {};
  return buildMetadata({
    title: cat.seoTitle,
    description: cat.seoDescription,
    path: `/catalog/category/${cat.slug}`,
    image: cat.image,
  });
}

export default async function CategoryPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const cat = getCategoryBySlug(slug);
  if (!cat) notFound();

  const db = await readCms();
  const items = applyProductOverrides(PRODUCTS, db.productOverrides, db.customProducts).filter((product) => product.category === cat.id);

  return (
    <>
      <JsonLd data={getItemListSchema(items, cat.name)} />

      <section className="py-10 sm:py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <Breadcrumbs
            items={[
              { name: "Каталог", path: "/catalog" },
              { name: cat.shortName, path: `/catalog/category/${cat.slug}` },
            ]}
          />

          <CatalogIntro title={cat.name} description={cat.description} image={cat.image} count={items.length} />

          <CatalogBrowser key={cat.id} initialCategory={cat.id} />
        </div>
      </section>

      <LeadCaptureSection source={`Раздел: ${cat.name}`} />
    </>
  );
}
