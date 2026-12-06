"use client";

import React, { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  Compass,
  DraftingCompass,
  Factory,
  Handshake,
  Lightbulb,
  Sparkles,
  Award,
} from "lucide-react";

/* ============================================================
   N7 CONSTRUCTION — секции в стиле Sulunur
   Структура: О компании → Workflow → Процесс → Решения →
   Каталог (отдельно) → Сравнение → Проекты → Технологии →
   Партнёры → FAQ (отдельно) → Сертификаты → Подписка
   ============================================================ */

function SectionLabel({ children, dark = false }: { children: React.ReactNode; dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] ${
        dark ? "text-white/80" : "text-ink/75"
      }`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${dark ? "bg-track-soft" : "bg-track"}`} />
      {children}
    </span>
  );
}

/* ---------------- О компании ---------------- */

export function AboutSection() {
  return (
    <section id="about" className="bg-[#e8e8df] py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-10 px-5 sm:px-6 lg:grid-cols-12 lg:gap-16 lg:px-8">
        <div className="lg:col-span-4">
          <p className="flex items-center gap-3 text-[11px] font-bold uppercase tracking-[0.18em] text-track"><span className="h-px w-8 bg-track" /> 02 / О компании</p>
          <p className="mt-8 text-sm font-semibold text-ink/70">N7 CONSTRUCTION<br />Спортивные решения в Казахстане</p>
        </div>
        <div className="lg:col-span-8">
          <h2 className="text-balance text-3xl font-bold leading-[1.1] tracking-[-0.045em] text-ink sm:text-5xl lg:text-[3.5rem]">Создаём основу для спорта, <span className="text-ink/70">который объединяет.</span></h2>
          <div className="mt-8 grid gap-6 text-sm leading-relaxed text-ink/65 sm:grid-cols-2 sm:text-base">
            <p>Помогаем подобрать покрытия, падел-корты и освещение для спортивных залов, клубов и открытых площадок.</p>
            <p>Поможем подобрать комплектацию под задачу и подготовить расчёт с доставкой по Казахстану. Образцы и монтаж — по запросу.</p>
          </div>

        </div>
      </div>
    </section>
  );
}

/* ---------------- Workflow: От идеи до запуска ---------------- */

const WORKFLOW = [
  {
    num: "01",
    title: "Проектирование",
    text: "Светотехнический расчёт и подбор оборудования с учётом норм освещённости и энергоэффективности. Подбор покрытия под вид спорта и нагрузку.",
    image: "/images/indoor-arena.jpg",
    alt: "Проектирование спортивного зала",
  },
  {
    num: "02",
    title: "Поставка",
    text: "Комплектация каталога: покрытия, падел-корты PD001–PD008 и прожекторы N7. Договор и счёт на оплату.",
    image: "/images/padel-court.jpg",
    alt: "Падел-корт с LED-освещением",
  },
  {
    num: "03",
    title: "Логистика",
    text: "Бережная упаковка и доставка до объекта в любой точке Казахстана. Образцы покрытий — до оформления поставки.",
    image: "/images/outdoor-court.jpg",
    alt: "Уличный спортивный корт",
  },
  {
    num: "04",
    title: "Монтаж и ПНР",
    text: "Профессиональный монтаж или шеф-монтаж. Возможности монтажа и настройки оборудования уточняются под проект.",
    image: "/images/track-epdm.jpg",
    alt: "Монтаж беговой дорожки",
  },
  {
    num: "05",
    title: "Сервис",
    text: "Гарантийное и постгарантийное обслуживание. Гарантия 5 лет на прожекторы N7, условия обслуживания уточняются при заказе.",
    image: "/images/wet-area-pool.jpg",
    alt: "Сервисное обслуживание бассейна",
  },
];

export function WorkflowSection() {
  const [active, setActive] = useState(0);
  const item = WORKFLOW[active];
  return (
    <section id="workflow" className="bg-[#14211e] py-20 sm:py-28 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <SectionLabel dark>Как мы работаем</SectionLabel>
            <h2 className="mt-4 text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-[-0.03em]">
              От идеи до запуска
            </h2>
          </div>
          <p className="max-w-sm text-sm leading-relaxed text-white/60">
            Системный подход: от замера и расчёта до монтажа и гарантии.
          </p>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-12">
          {/* Список этапов */}
          <div className="lg:col-span-5 flex flex-col gap-2">
            {WORKFLOW.map((w, i) => {
              const isActive = i === active;
              return (
                <button
                  key={w.num}
                  type="button"
                  onClick={() => setActive(i)}
                  aria-pressed={isActive}
                  className={`group flex items-center gap-4 rounded-[22px] p-4 sm:p-5 text-left transition-all duration-300 ${
                    isActive
                      ? "bg-white text-ink shadow-elevated"
                      : "bg-white/[0.05] text-white ring-1 ring-white/10 hover:bg-white/[0.09]"
                  }`}
                >
                  <span
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full font-mono text-sm font-extrabold ${
                      isActive ? "bg-track text-white" : "bg-white/10 text-white/70"
                    }`}
                  >
                    {w.num}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className={`block text-base font-extrabold tracking-[-0.01em] ${isActive ? "text-ink" : "text-white"}`}>
                      {w.title}
                    </span>
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 transition-transform duration-300 ${isActive ? "rotate-180 text-track" : "text-white/40"}`}
                  />
                </button>
              );
            })}
          </div>

          {/* Изображение активного этапа */}
          <div className="lg:col-span-7">
            <div className="relative h-[320px] sm:h-[420px] overflow-hidden rounded-[20px] ring-1 ring-white/10">
              <Image
                key={item.num}
                src={item.image}
                alt={item.alt}
                fill
                sizes="(max-width: 1024px) 100vw, 58vw"
                className="object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/20 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-6 sm:p-8">
                <span className="font-mono text-xs font-bold text-track-soft">{item.num}</span>
                <h3 className="mt-1 text-2xl sm:text-3xl font-extrabold tracking-[-0.02em]">{item.title}</h3>
                <p className="mt-2 max-w-xl text-sm leading-relaxed text-white/75">{item.text}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ---------------- Комплексные решения ---------------- */

const SOLUTIONS = [
  {
    title: "Спортивные залы",
    text: "Рулонный ПВХ 2–8 мм и спортивный паркет для баскетбола, волейбола, гандбола и настольного тенниса.",
    image: "/images/indoor-arena.jpg",
    href: "/catalog/category/flooring",
    meta: "ПВХ · Паркет",
  },
  {
    title: "Корты и стадионы",
    text: "Модульная плитка, беговые дорожки и прожекторы N7 TITAN / VEKTOR до 1250 Вт для открытых площадок.",
    image: "/images/outdoor-court.jpg",
    href: "/catalog/category/lighting",
    meta: "Модули · Дорожки · Свет",
  },
  {
    title: "Бассейны и влажные зоны",
    text: "Дренажный настил 3816–3819 для бассейнов, душевых и раздевалок. Безопасное покрытие во влажных зонах.",
    image: "/images/wet-area-pool.jpg",
    href: "/catalog/sub/wet",
    meta: "Дренаж 3816–3819",
  },
  {
    title: "Падел-корты",
    text: "Комплектные корты 20 × 10 м PD001–PD008: панорамные, суперпанорамный, с навесом и классические.",
    image: "/images/padel-canopy.jpg",
    href: "/catalog/sub/padel",
    meta: "PD001–PD008 · 20×10 м",
  },
];

export function SolutionsSection() {
  return (
    <section id="solutions" className="bg-[#14211e] py-20 sm:py-28 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <SectionLabel dark>Компетенции</SectionLabel>
            <h2 className="mt-4 text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-[-0.03em]">
              Комплексные решения
            </h2>
          </div>
          <Link
            href="/catalog"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-white/70 hover:text-track-soft transition-colors"
          >
            Весь каталог <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SOLUTIONS.map((s) => (
            <Link
              key={s.title}
              href={s.href}
              className="group relative flex h-[340px] sm:h-[400px] flex-col justify-end overflow-hidden rounded-[20px] ring-1 ring-white/10"
            >
              <Image
                src={s.image}
                alt={s.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/90 via-ink/30 to-ink/10" />
              <div className="relative p-6">
                <span className="rounded-full bg-white/15 px-3 py-1 text-[10.5px] font-bold text-white/90 ring-1 ring-white/20 backdrop-blur-md">
                  {s.meta}
                </span>
                <h3 className="mt-3 text-xl font-extrabold tracking-[-0.02em]">{s.title}</h3>
                <p className="mt-1.5 text-xs leading-relaxed text-white/70">{s.text}</p>
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-track-soft transition-colors">
                  Смотреть <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Почему выбирают N7 (сравнение) ---------------- */

const COMPARE_ROWS: { param: string; n7: string; market: string }[] = [
  { param: "Светоотдача", n7: "160–165 лм/Вт", market: "150–160 лм/Вт" },
  { param: "Мощность", n7: "250–1250 Вт", market: "120–600 Вт" },
  { param: "Моделей", n7: "13", market: "12" },
  { param: "Светодиоды", n7: "5050 SMD", market: "5050 SMD" },
  { param: "Управление", n7: "DALI / DMX в серии TITAN DMX", market: "Уточняйте для модели" },
  { param: "Гарантия", n7: "5 лет", market: "5 лет" },
];

export function CompareSection() {
  return (
    <section id="compare" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <SectionLabel>Почему выбирают N7</SectionLabel>
          <h2 className="mt-4 text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-[-0.03em] text-ink">
            Сравните линейки света
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-ink/60">
            Две линейки прожекторов N7 для разных задач: сравните основные характеристики и подберите модель для своего объекта.
          </p>
        </div>

        <div className="mt-10 overflow-hidden rounded-[20px] ring-1 ring-ink/[0.08] shadow-card">
          <div className="overflow-x-auto custom-scrollbar" role="region" aria-label="Сравнение линеек освещения" tabIndex={0}>
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead>
                <tr className="bg-ink text-white">
                  <th className="px-5 sm:px-7 py-4 text-xs font-bold uppercase tracking-[0.12em] text-white/60">
                    Параметр
                  </th>
                  <th className="px-5 sm:px-7 py-4">
                    <span className="inline-flex items-center gap-2 text-sm font-extrabold">
                      <span className="rounded-full bg-track px-2.5 py-0.5 text-[11px] font-extrabold">N7</span>
                      N7 TITAN
                    </span>
                  </th>
                  <th className="px-5 sm:px-7 py-4 text-xs font-bold uppercase tracking-[0.12em] text-white/60">
                    N7 VEKTOR
                  </th>
                </tr>
              </thead>
              <tbody>
                {COMPARE_ROWS.map((r, i) => (
                  <tr key={r.param} className={i % 2 === 0 ? "bg-white" : "bg-canvas"}>
                    <td className="px-5 sm:px-7 py-4 font-semibold text-ink/80">{r.param}</td>
                    <td className="px-5 sm:px-7 py-4">
                      <span className="inline-flex items-center gap-2 font-extrabold text-ink">
                        <Check className="h-4 w-4 shrink-0 text-track" />
                        {r.n7}
                      </span>
                    </td>
                    <td className="px-5 sm:px-7 py-4 text-ink/70">{r.market}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <p className="mt-4 text-[11px] leading-relaxed text-ink/70">
          Характеристики зависят от конкретной модели. Уточняйте комплектацию при заказе.
        </p>
      </div>
    </section>
  );
}

/* ---------------- Пространства для спорта ---------------- */

const PROJECTS = [
  {
    title: "Спортивный зал · ПВХ-покрытие",
    text: "Рулонный ПВХ 7 мм для игрового зала",
    image: "/images/pvc-hall.jpg",
    tag: "Покрытия",
    href: "/catalog/sub/pvc",
  },
  {
    title: "Падел-корт · PD006 с навесом",
    text: "Корт 20 × 10 м со встроенным навесом",
    image: "/images/padel-canopy.jpg",
    tag: "Падел",
    href: "/catalog/sub/padel",
  },
  {
    title: "Уличный корт · Модульная плитка",
    text: "SES Elite / E630 для открытой площадки",
    image: "/images/outdoor-court.jpg",
    tag: "Модули",
    href: "/catalog/sub/modular",
  },
  {
    title: "Беговая дорожка · 13 мм",
    text: "Сборная рулонная дорожка 1,22 × 20 м",
    image: "/images/track-epdm.jpg",
    tag: "Дорожки",
    href: "/catalog/sub/track",
  },

];

export function ProjectsSection() {
  return (
    <section id="projects" className="bg-canvas py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <SectionLabel>Примеры решений</SectionLabel>
            <h2 className="mt-4 text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-[-0.03em] text-ink">
              Пространства для спорта
            </h2>
            <p className="mt-3 text-sm text-ink/60">Примеры применения продукции — не портфолио выполненных объектов.</p>
          </div>
          <Link
            href="/catalog"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-ink/60 hover:text-track transition-colors"
          >
            В каталог <ArrowUpRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {PROJECTS.map((p) => (
            <Link
              key={p.title}
              href={p.href}
              className="group relative block h-[280px] sm:h-[320px] overflow-hidden rounded-[20px] ring-1 ring-ink/[0.07]"
            >
              <Image
                src={p.image}
                alt={p.title}
                fill
                sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                className="object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/25 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-5 sm:p-6 text-white">
                <span className="rounded-full bg-white/15 px-3 py-1 text-[10.5px] font-bold ring-1 ring-white/20 backdrop-blur-md">
                  {p.tag}
                </span>
                <h3 className="mt-2.5 text-lg font-extrabold tracking-[-0.02em] leading-snug">{p.title}</h3>
                <p className="mt-1 text-xs text-white/70">{p.text}</p>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ---------------- Передовые технологии ---------------- */

const TECH = [
  { icon: DraftingCompass, title: "Покрытия под задачу", text: "Рулонные, деревянные и модульные решения для разных видов спорта и пространств." },
  { icon: Lightbulb, title: "Прожекторы N7", text: "Четыре линейки прожекторов мощностью от 100 до 1250 Вт. Гарантия — 5 лет." },
  { icon: Award, title: "Защита оборудования", text: "В линейках VEKTOR, KRON и KORT представлены модели с защитой IP66 или IP67." },
  { icon: Sparkles, title: "Управление светом", text: "В линейке TITAN DMX доступны варианты управления DALI и DMX." },
];

export function TechSection() {
  return (
    <section id="tech" className="bg-[#14211e] py-20 sm:py-28 text-white">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionLabel dark>Инновации</SectionLabel>
        <h2 className="mt-4 text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-[-0.03em]">
          Передовые технологии
        </h2>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TECH.map((t) => {
            const Icon = t.icon;
            return (
              <div
                key={t.title}
                className="group rounded-[20px] bg-white/[0.05] p-6 ring-1 ring-white/10 transition-all duration-300 hover:bg-white/[0.09] hover:-translate-y-0.5"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-full bg-track/15 text-track-soft group-hover:bg-track group-hover:text-white transition-colors">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-base font-extrabold tracking-[-0.01em]">{t.title}</h3>
                <p className="mt-2 text-xs leading-relaxed text-white/60">{t.text}</p>
              </div>
            );
          })}
        </div>


      </div>
    </section>
  );
}

/* ---------------- Партнёрам ---------------- */

const PARTNERS = [
  {
    icon: Compass,
    title: "Архитекторам и дизайнерам",
    text: "Воплощаем ваши идеи в свет и покрытие. Полная техническая поддержка на этапе концепции.",
    items: ["Подбор покрытий", "Подбор освещения", "Решения для спортивных объектов", "Обсуждение требований проекта"],
    cta: "Обсудить проект",
  },
  {
    icon: Handshake,
    title: "Дилерам и дистрибьюторам",
    text: "Обсудим ассортимент продукции и условия сотрудничества под ваш запрос.",
    items: ["Покрытия для спорта", "Падел-корты", "Прожекторы N7", "Условия сотрудничества по запросу"],
    cta: "Стать дилером",
  },
  {
    icon: Factory,
    title: "Строительным компаниям",
    text: "Поможем подобрать продукцию и комплектацию для спортивного объекта. Сроки и монтаж уточняются под проект.",
    items: ["Комплектация объекта", "Доставка по Казахстану", "Монтаж по запросу", "Гарантия на свет N7 — 5 лет"],
    cta: "Обсудить объект",
  },
];

export function PartnersSection() {
  return (
    <section id="partners" className="bg-white py-16 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl">
          <SectionLabel>Сотрудничество</SectionLabel>
          <h2 className="mt-4 text-3xl sm:text-5xl font-extrabold leading-[1.08] tracking-[-0.03em] text-ink">
            Станьте партнёром N7
          </h2>
          <p className="mt-4 text-sm sm:text-base leading-relaxed text-ink/60">
            Индивидуальные условия для каждого участника рынка. Выберите формат взаимодействия.
          </p>
        </div>

        <div className="mt-10 grid gap-4 lg:grid-cols-3">
          {PARTNERS.map((p) => {
            const Icon = p.icon;
            return (
              <div
                key={p.title}
                className="group flex flex-col rounded-[20px] bg-canvas p-6 sm:p-7 ring-1 ring-ink/[0.07] transition-all duration-300 hover:-translate-y-0.5 hover:shadow-elevated"
              >
                <span className="flex h-12 w-12 items-center justify-center rounded-full bg-ink text-white group-hover:bg-track transition-colors">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-lg font-extrabold tracking-[-0.02em] text-ink">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink/60">{p.text}</p>
                <ul className="mt-5 space-y-2.5">
                  {p.items.map((it) => (
                    <li key={it} className="flex items-start gap-2.5 text-xs font-semibold text-ink/75">
                      <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-track" />
                      {it}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/contacts"
                  className="mt-6 inline-flex h-11 items-center justify-center gap-2 rounded-full bg-ink px-5 text-xs font-extrabold text-white hover:bg-track transition-colors"
                >
                  {p.cta}
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

