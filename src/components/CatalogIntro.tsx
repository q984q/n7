import React from "react";
import Image from "next/image";

export function CatalogIntro({ title, description, image, count, metrics }: { title: string; description: string; image: string; count: number; metrics?: { label: string; value: string }[] }) {
  const studio = image.includes("/products/");
  return (
    <div className="mb-8 overflow-hidden rounded-[24px] bg-[#14211e] text-white md:grid md:grid-cols-12">
      <div className="p-6 sm:p-8 lg:p-10 md:col-span-8">
        <p className="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.14em] text-track-soft"><span className="h-px w-7 bg-track-soft" />Каталог N7</p>
        <h1 className="mt-4 text-balance text-3xl font-extrabold leading-[1.08] tracking-[-0.04em] sm:text-5xl">{title}</h1>
        <p className="mt-4 hidden max-w-3xl text-sm leading-relaxed text-white/80 md:block sm:text-base">{description}</p>
        <details className="mt-4 md:hidden">
          <summary className="cursor-pointer text-sm font-bold text-white underline decoration-white/40 underline-offset-4">Описание раздела</summary>
          <p className="mt-3 text-sm leading-relaxed text-white/80">{description}</p>
        </details>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-3 border-t border-white/20 pt-5 text-xs text-white/80">
          <span><strong className="text-white">{count}</strong> поз. в каталоге</span>
          {metrics?.filter((m) => m.label !== "Позиций в разделе").map((m) => <span key={m.label}>{m.label}: <strong className="text-white">{m.value}</strong></span>)}
        </div>
      </div>
      <div className={`relative min-h-[160px] md:col-span-4 md:min-h-full ${studio ? "bg-white" : "bg-ink"}`}>
        <Image src={image} alt="" fill sizes="(max-width: 768px) 100vw, 33vw" className={studio ? "object-contain p-6" : "object-cover"} />
        {!studio && <span className="absolute bottom-3 right-4 rounded bg-ink/70 px-2 py-1 text-xs text-white">Иллюстрация</span>}
      </div>
    </div>
  );
}
