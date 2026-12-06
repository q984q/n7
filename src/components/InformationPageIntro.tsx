import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Breadcrumbs } from "@/components/Breadcrumbs";

const imagery: Record<string, { src: string; caption: string; index: string }> = {
  "/about": { src: "/images/indoor-arena.jpg", caption: "Пространство для спорта", index: "01" },
  "/workflow": { src: "/images/outdoor-court.jpg", caption: "От задачи к решению", index: "02" },
  "/solutions": { src: "/images/padel-court.jpg", caption: "Решения для объектов", index: "03" },
  "/projects": { src: "/images/pvc-hall.jpg", caption: "Примеры применения", index: "04" },
  "/partners": { src: "/images/padel-canopy.jpg", caption: "Сотрудничество", index: "05" },
};

export function InformationPageIntro({ title, description, path }: { title: string; description: string; path: string }) {
  const image = imagery[path];
  return (
    <section className="bg-canvas pt-7 pb-8 sm:pt-10 sm:pb-12">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <Breadcrumbs items={[{ name: title, path }]} />
        <div className="overflow-hidden rounded-[24px] bg-[#14211e] text-white lg:grid lg:min-h-[450px] lg:grid-cols-2">
          <div className="relative flex flex-col justify-between gap-12 p-6 sm:p-10 lg:p-12">
            <div>
              <p className="flex items-center gap-3 text-xs font-bold uppercase tracking-[0.14em] text-[#f0b5a1]"><span className="h-px w-8 bg-track-soft" /> N7 CONSTRUCTION · Казахстан</p>
              <h1 className="mt-8 max-w-2xl text-balance text-4xl font-extrabold leading-[1.05] tracking-[-0.045em] sm:text-6xl">{title}</h1>
              <p className="mt-6 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">{description}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/catalog" className="inline-flex min-h-12 items-center gap-3 rounded-full bg-white px-6 text-sm font-bold text-ink hover:bg-canvas transition-colors">Открыть каталог <ArrowRight className="h-4 w-4" /></Link>
                <Link href="/contacts" className="inline-flex min-h-12 items-center gap-2 rounded-full border border-white/35 px-6 text-sm font-bold text-white hover:bg-white/10 transition-colors">Обсудить задачу <ArrowUpRight className="h-4 w-4" /></Link>
              </div>
            </div>
            <div className="flex items-center gap-3 border-t border-white/20 pt-5 text-xs font-semibold text-white/70"><span className="font-mono text-track-soft">{image?.index}</span><span>{image?.caption}</span></div>
          </div>
          {image && <div className="relative min-h-[230px] sm:min-h-[320px] lg:min-h-full">
            <Image src={image.src} alt="" fill priority sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#14211e]/70 via-transparent to-transparent lg:bg-gradient-to-r lg:from-[#14211e]/30 lg:to-transparent" />
            <span className="absolute bottom-5 right-6 rounded bg-ink/70 px-2 py-1 text-xs font-medium text-white">Иллюстрация</span>
          </div>}
        </div>
      </div>
    </section>
  );
}
