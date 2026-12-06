import React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { PRODUCTS } from "@/data/products";
import { readCms, applyProductOverrides } from "@/lib/cms";
import { SPORT_FILTERS } from "@/data/product-ui";
import { SITE_CONFIG } from "@/config/site";
import { buildMetadata } from "@/lib/seo";
import { HomeCatalogShowcase } from "@/components/HomeInteractive";
import { LeadCaptureSection } from "@/components/LeadCaptureSection";
import { ScrollRail } from "@/components/ScrollRail";


export const metadata = buildMetadata({
  title:
    "N7 CONSTRUCTION — Спортивные покрытия, падел-корты и LED-прожекторы в Казахстане",
  description:
    "Поставка спортивных покрытий, падел-кортов 20×10 м (PD001–PD008) и светодиодных прожекторов N7 TITAN, VEKTOR, KRON, KORT по всему Казахстану. Образцы и монтаж — по запросу.",
  path: "/",
  image: "/images/padel-court.jpg",
});

const DIRECTION_CARDS = [
  {
    slug: "flooring",
    title: "Спортивные покрытия",
    meta: "Для залов и площадок",
    tags: "Залы, стадионы, уличные корты и бассейны",
    image: "/images/indoor-arena.jpg",
    style: "photo" as const,
  },
  {
    slug: "infrastructure",
    title: "Падел-корты",
    meta: "PD001–PD008",
    tags: "20 × 10 м · Панорамные, с навесом, классика",
    image: "/images/padel-canopy.jpg",
    style: "photo" as const,
  },
  {
    slug: "lighting",
    title: "LED-прожекторы N7",
    meta: "Профессиональный свет",
    tags: "Корты, поля и стадионы · 100–1250 Вт",
    image: "/images/products/led-titan-dmx-front.jpg",
    style: "studio" as const,
  },
];

export const dynamic = "force-dynamic";

export default async function HomePage() {
  const db = await readCms();
  const products = applyProductOverrides(PRODUCTS, db.productOverrides, db.customProducts);
  const stats = SITE_CONFIG.stats.map((stat, index) => index === 0 ? { ...stat, value: products.length } : index === 1 ? { ...stat, value: products.filter((p) => p.category === "lighting").length } : stat);
  return (
    <>
      {/* Architectural hero */}
      <section className="relative isolate flex min-h-[760px] min-h-[92svh] flex-col overflow-hidden bg-[#101b19] text-white">
        <Image
          src="/images/hero-modern.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover object-[62%_center]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0d1715]/95 via-[#101b19]/75 to-[#101b19]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#0d1715] via-transparent to-[#0d1715]/30" />
        <div className="relative mx-auto flex w-full max-w-7xl flex-1 flex-col justify-end px-5 pb-8 pt-36 sm:px-6 sm:pb-10 lg:px-8 lg:pt-44">
          <div className="max-w-4xl pb-14 sm:pb-20 lg:pb-24">
            <div className="mb-7 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.2em] text-white/75">
              <span className="h-px w-10 bg-track" /> N7 CONSTRUCTION / КАЗАХСТАН
            </div>
            <h1 className="text-balance text-[clamp(2.4rem,6.4vw,5.8rem)] font-bold leading-[1.03] tracking-[-0.05em]">
              Спортивные покрытия.<br />
              <span className="text-[#e7b8a4]">Корты и свет.</span>
            </h1>
            <p className="mt-7 max-w-lg text-base leading-relaxed text-white/75 sm:text-lg">
              Спортивные покрытия, падел-корты и профессиональное освещение для объектов по всему Казахстану.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link href="/catalog" className="group inline-flex h-14 items-center gap-8 rounded-full bg-[#f3eee6] pl-6 pr-2 text-sm font-extrabold text-ink transition-colors hover:bg-white">
                Смотреть каталог <span className="flex h-10 w-10 items-center justify-center rounded-full bg-track text-white transition-transform group-hover:rotate-45"><ArrowUpRight className="h-4 w-4" /></span>
              </Link>
              <a href="#directions" className="inline-flex h-14 items-center gap-3 rounded-full border border-white/30 px-6 text-sm font-bold text-white transition-colors hover:bg-white/10">
                Наши решения <ArrowRight className="h-4 w-4" />
              </a>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-x-5 gap-y-6 border-t border-white/25 pt-6 sm:grid-cols-4 sm:gap-8">
            {stats.map((st) => (
              <div key={st.label}>
                <div className="text-2xl font-bold tracking-tight text-white sm:text-3xl tabular-nums">{st.value}<span className="text-[#e7b8a4]">{st.suffix}</span></div>
                <div className="mt-1 text-xs text-white/60">{st.label}</div>
              </div>
            ))}
          </div>
          <p className="mt-5 text-[10px] text-white/45">Иллюстрация концепции спортивного пространства</p>
        </div>
      </section>

      {/* ===== Направления (3 карточки) ===== */}
      <section id="directions" className="bg-canvas py-20 sm:py-28">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="mb-4 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.18em] text-track"><span className="h-px w-8 bg-track" /> 01 / Направления</p>
              <h2 className="text-4xl font-bold leading-[1.05] tracking-[-0.045em] text-ink sm:text-6xl">Всё для игры.<br /><span className="text-ink/70">В одном месте.</span></h2>
            </div>
            <Link
              href="/catalog"
              className="inline-flex items-center gap-1 text-xs font-bold text-ink/65 hover:text-track transition-colors"
            >
              Весь каталог · {products.length} позиций
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="lg:hidden">
            <ScrollRail
              fadeColor="canvas"
              showArrows={false}
              showProgress
              snap
              stepRatio={0.86}
              trackClassName="flex items-stretch gap-4 pb-1"
              ariaLabel="Направления каталога"
            >
              {DIRECTION_CARDS.map((card) => (
                <DirectionCard
                  key={card.slug}
                  card={card}
                  className="w-[84vw] max-w-[360px] shrink-0 snap-start"
                />
              ))}
            </ScrollRail>
          </div>

          <div className="hidden lg:grid gap-5 lg:grid-cols-3">
            {DIRECTION_CARDS.map((card) => (
              <DirectionCard key={card.slug} card={card} />
            ))}
          </div>

          <div className="pt-2">
            <ScrollRail
              fadeColor="canvas"
              trackClassName="flex items-center gap-2 py-0.5"
              ariaLabel="Быстрый подбор по виду спорта"
            >
              <span className="shrink-0 text-xs font-bold text-ink/70 mr-1">
                Под задачу:
              </span>
              {SPORT_FILTERS.map((sf) => (
                <Link
                  key={sf.id}
                  href={`/catalog?sport=${sf.id}`}
                  className="shrink-0 rounded-full bg-white px-4 py-2 text-xs font-bold text-ink/80 ring-1 ring-ink/[0.08] shadow-sm hover:bg-ink hover:text-white transition-all"
                >
                  {sf.label}
                </Link>
              ))}
            </ScrollRail>
          </div>
        </div>
      </section>

      {/* Каталог ближе к началу: посетители быстрее переходят к выбору. */}
      <HomeCatalogShowcase />

      <section className="bg-[#e8e8df] py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-track">N7 CONSTRUCTION</p>
          <h2 className="mt-4 max-w-2xl text-3xl font-extrabold tracking-[-0.03em] text-ink sm:text-5xl">От идеи спортивного пространства до подбора продукции</h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink/70">Узнайте о направлениях N7, этапах работы и возможностях сотрудничества.</p>
          <div className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {[
              { id: "about", href: "/about", title: "О компании", text: "Чем занимается N7 CONSTRUCTION" },
              { id: "workflow", href: "/workflow", title: "Как мы работаем", text: "Подбор, поставка и монтаж по запросу" },
              { id: "solutions", href: "/solutions", title: "Решения", text: "Покрытия, корты и освещение" },
              { id: "projects", href: "/projects", title: "Примеры решений", text: "Иллюстрации применения продукции" },
              { id: "partners", href: "/partners", title: "Партнёрам", text: "Возможности сотрудничества" },
            ].map((item) => (
              <Link key={item.id} id={item.id} href={item.href} className="group flex min-h-36 flex-col justify-between rounded-[20px] bg-white p-6 ring-1 ring-ink/[0.08] transition-all hover:-translate-y-0.5 hover:shadow-card">
                <span className="flex items-start justify-between gap-4 text-lg font-extrabold text-ink group-hover:text-track">{item.title}<ArrowUpRight className="h-5 w-5 shrink-0" /></span>
                <span className="mt-3 text-sm text-ink/70">{item.text}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ===== Контакты + форма ===== */}
      <LeadCaptureSection source="Главная страница" />
    </>
  );
}

function DirectionCard({
  card,
  className = "",
}: {
  card: (typeof DIRECTION_CARDS)[number];
  className?: string;
}) {
  if (card.style === "studio") {
    return (
      <Link
        href={`/catalog/category/${card.slug}`}
        className={`group relative flex h-[420px] sm:h-[480px] flex-col justify-between overflow-hidden rounded-[20px] bg-white p-6 ring-1 ring-ink/[0.08] shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elevated ${className}`}
      >
        <div className="relative z-10 flex items-center justify-between">
          <span className="rounded-full bg-canvas px-3 py-1 text-[11px] font-bold text-ink/75">
            {card.meta}
          </span>
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-white transition-transform duration-300 group-hover:scale-105 group-hover:bg-track">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </div>
        <div className="relative z-10">
          <h3 className="text-xl font-extrabold tracking-[-0.02em] text-ink">{card.title}</h3>
          <p className="mt-1 text-xs font-medium text-ink/70">{card.tags}</p>
        </div>
        <Image
          src={card.image}
          alt={card.title}
          fill
          sizes="(max-width: 1024px) 84vw, 33vw"
          className="object-contain p-8 pt-16 transition-transform duration-500 group-hover:scale-105"
        />
      </Link>
    );
  }

  return (
    <Link
      href={`/catalog/category/${card.slug}`}
      className={`group relative flex h-[420px] sm:h-[480px] flex-col justify-end overflow-hidden rounded-[20px] ring-1 ring-ink/[0.08] shadow-card transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elevated ${className}`}
    >
      <Image
        src={card.image}
        alt={card.title}
        fill
        sizes="(max-width: 1024px) 84vw, 33vw"
        className="object-cover transition-transform duration-700 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent" />
      <div className="relative z-10 p-6 text-white">
        <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold ring-1 ring-white/20 backdrop-blur-md">
          {card.meta}
        </span>
        <h3 className="mt-3 text-xl font-extrabold tracking-[-0.02em]">{card.title}</h3>
        <p className="mt-1 text-xs font-medium text-white/70">{card.tags}</p>
      </div>
      <span className="absolute right-5 top-5 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-ink transition-transform duration-300 group-hover:scale-105 group-hover:bg-track group-hover:text-white">
        <ArrowUpRight className="h-4 w-4" />
      </span>
    </Link>
  );
}
