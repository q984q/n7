"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  ChevronDown,
  Phone,
  Scale,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { useStore } from "@/context/StoreContext";
import { SUBCATEGORIES } from "@/data/subcategories";

const NAV_ITEMS = [
  { label: "Каталог", href: "/catalog" },
  { label: "О компании", href: "/about" },
  { label: "Этапы", href: "/workflow" },
  { label: "Решения", href: "/solutions" },
  { label: "Примеры", href: "/projects" },
  { label: "Партнёрам", href: "/partners" },
  { label: "Контакты", href: "/contacts" },
];

export function Header() {
  const pathname = usePathname();
  const {
    cartCount,
    openCart,
    compareIds,
    openLeadModal,
    liveProducts,
    liveSettings,
  } = useStore();
  const [megaOpen, setMegaOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMegaOpen(false);
  }, [pathname]);

  if (pathname?.startsWith("/admin")) return null;

  const isHome = pathname === "/";
  const hasBanner = Boolean(
    liveSettings.promoBannerActive && liveSettings.promoBannerText.trim()
  );
  const phoneHref = liveSettings.phone
    ? `tel:+${liveSettings.phone.replace(/\D/g, "")}`
    : "";

  const isCatalogSection =
    pathname === "/catalog" || pathname?.startsWith("/catalog/sub/");

  return (
    <>
      <header
        style={{
          paddingTop: "calc(env(safe-area-inset-top, 0px) + 10px)",
        }}
        className="fixed inset-x-0 top-0 z-40 pointer-events-none px-3 sm:px-5 sm:pt-4"
      >
        <div className="mx-auto flex max-w-7xl flex-col items-center">
          {/* Опциональная информационная мини-капсула из /admin */}
          {hasBanner && (
            <div className="pointer-events-auto mb-2 inline-flex max-w-full items-center gap-2 rounded-full bg-ink/90 px-4 py-1 text-[11px] font-medium text-white/90 shadow-lg ring-1 ring-white/15 backdrop-blur-xl">
              <Sparkles className="h-3 w-3 shrink-0 text-track" />
              <span className="truncate">{liveSettings.promoBannerText}</span>
            </div>
          )}

          {/* Главный парящий округлый остров навигации */}
          <div
            onMouseLeave={(event) => { if (!event.currentTarget.contains(document.activeElement)) setMegaOpen(false); }}
            onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setMegaOpen(false); }}
            onKeyDown={(event) => {
              if (event.key === "Escape" && megaOpen) {
                event.preventDefault();
                setMegaOpen(false);
                menuButtonRef.current?.focus();
              }
            }}
            className={`pointer-events-auto relative w-full transition-all duration-300 ease-out ${
              scrolled ? "max-w-[1200px]" : "max-w-[1280px]"
            }`}
          >
            <div
              className={`flex items-center justify-between gap-2 rounded-full p-1.5 pl-2 pr-2 text-white backdrop-blur-2xl transition-all duration-300 ${
                scrolled
                  ? "bg-[#0B0F14]/[0.94] ring-1 ring-white/15 shadow-[0_18px_48px_-12px_rgba(11,15,20,0.52),0_4px_14px_rgba(11,15,20,0.18)]"
                  : "bg-[#0B0F14]/[0.86] ring-1 ring-white/[0.16] shadow-[0_12px_36px_-10px_rgba(11,15,20,0.38),0_2px_10px_rgba(11,15,20,0.12)]"
              }`}
            >
              {/* Логотип с круглой эмблемой */}
              <Link
                href="/"
                aria-label="N7 CONSTRUCTION — на главную"
                className="shrink-0 rounded-full pr-1 sm:pr-2 focus:outline-none focus-visible:ring-2 focus-visible:ring-track"
              >
                <BrandLogo theme="dark" compact pill />
              </Link>

              {/* Центральная капсула навигации (Desktop >= lg; на мобильных — нижний остров) */}
              <nav
                aria-label="Основная навигация"
                className="hidden lg:flex items-center gap-0.5 rounded-full bg-white/[0.06] p-1 ring-1 ring-inset ring-white/[0.07]"
              >
                <div className="flex items-center" onMouseEnter={() => setMegaOpen(true)}>
                  <Link
                    href="/catalog"
                    className={`inline-flex items-center rounded-l-full py-2 pl-2.5 pr-1 text-[12px] font-semibold transition-all ${
                      isCatalogSection || megaOpen ? "bg-white text-ink" : "text-white/75 hover:text-white hover:bg-white/10"
                    }`}
                  >
                    Каталог
                  </Link>
                  <button
                    ref={menuButtonRef}
                    type="button"
                    aria-label={megaOpen ? "Закрыть разделы каталога" : "Открыть разделы каталога"}
                    aria-expanded={megaOpen}
                    aria-controls={megaOpen ? "desktop-catalog-menu" : undefined}
                    onClick={() => setMegaOpen((open) => !open)}
                    className={`inline-flex h-9 w-9 items-center justify-center rounded-r-full transition-colors ${isCatalogSection || megaOpen ? "bg-white text-ink" : "text-white/75 hover:bg-white/10 hover:text-white"}`}
                  >
                    <ChevronDown className={`h-3.5 w-3.5 transition-transform ${megaOpen ? "rotate-180" : ""}`} />
                  </button>
                </div>

                {NAV_ITEMS.slice(1).map((item) => {
                  const active = pathname === item.href;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onMouseEnter={() => setMegaOpen(false)}
                      className={`${item.label === "Примеры" || item.label === "Партнёрам" ? "hidden xl:inline-flex" : "inline-flex"} rounded-full px-2 py-2 text-[12px] font-semibold whitespace-nowrap transition-all duration-200 ${
                        active
                          ? "bg-white text-ink shadow-sm"
                          : "text-white/75 hover:text-white hover:bg-white/10"
                      }`}
                    >
                      {item.label}
                    </Link>
                  );
                })}
              </nav>

              {/* Правая группа действий внутри верхнего острова */}
              <div className="flex items-center gap-1.5 shrink-0">
                {liveSettings.phone && (
                  <a
                    href={phoneHref}
                    title={liveSettings.phone}
                    aria-label={`Позвонить: ${liveSettings.phone}`}
                    className="inline-flex lg:hidden xl:inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.08] text-white/85 ring-1 ring-inset ring-white/10 hover:bg-white/15 hover:text-white transition-colors"
                  >
                    <Phone className="h-3.5 w-3.5 text-track" />
                  </a>
                )}

                <Link
                  href="/compare"
                  title="Сравнение характеристик"
                  aria-label="Сравнение характеристик"
                  className={`relative inline-flex h-9 w-9 items-center justify-center rounded-full ring-1 ring-inset transition-colors ${
                    pathname === "/compare"
                      ? "bg-white text-ink ring-white"
                      : "bg-white/[0.08] text-white/80 ring-white/10 hover:bg-white/15 hover:text-white"
                  }`}
                >
                  <Scale className="h-3.5 w-3.5" />
                  {compareIds.length > 0 && (
                    <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-track px-1 text-[9.5px] font-extrabold text-white ring-2 ring-[#0B0F14]">
                      {compareIds.length}
                    </span>
                  )}
                </Link>

                {/* Кнопка списка на десктопе (на мобильных — в нижнем доке) */}
                <button
                  type="button"
                  onClick={openCart}
                  aria-label="Открыть список запроса КП"
                  className="relative hidden lg:inline-flex h-9 items-center gap-1.5 rounded-full bg-white/[0.08] px-3 text-xs font-bold text-white ring-1 ring-inset ring-white/10 hover:bg-white/15 transition-colors"
                >
                  <ShoppingBag className="h-3.5 w-3.5 text-track" />
                  <span>Список</span>
                  {cartCount > 0 && (
                    <span className="flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-track px-1.5 text-[10px] font-extrabold text-white">
                      {cartCount}
                    </span>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    openLeadModal({
                      title: "Запросить коммерческое предложение",
                      source: "Остров навигации",
                    })
                  }
                  className="inline-flex h-9 items-center rounded-full bg-track px-3.5 sm:px-4 text-xs font-extrabold text-white shadow-[0_4px_16px_rgba(217,68,35,0.42)] hover:bg-track-hover active:scale-[0.98] transition-all whitespace-nowrap"
                >
                  <span className="sm:hidden">Запрос КП</span>
                  <span className="hidden sm:inline">Запросить КП</span>
                </button>
              </div>
            </div>

            {/* Выпадающий округлый остров подкатегорий (Desktop) */}
            {megaOpen && (
              <div id="desktop-catalog-menu" className="hidden lg:block absolute left-1/2 top-full -translate-x-1/2 pt-2.5 w-[700px] max-w-[calc(100vw-2rem)]">
                <div className="max-h-[calc(100dvh-104px)] overflow-y-auto overscroll-contain dark-scrollbar rounded-[28px] bg-[#0B0F14]/95 p-5 text-white shadow-[0_28px_70px_-14px_rgba(11,15,20,0.6)] ring-1 ring-white/[0.14] backdrop-blur-2xl">
                  <div className="mb-3.5 flex items-center justify-between px-1">
                    <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-white/45">
                      {SUBCATEGORIES.length} товарных групп • {liveProducts.length} позиций
                    </span>
                    <Link
                      href="/catalog"
                      onClick={() => setMegaOpen(false)}
                      className="inline-flex items-center gap-1 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold text-white hover:bg-track transition-colors"
                    >
                      Весь каталог
                      <ArrowUpRight className="h-3 w-3" />
                    </Link>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    {SUBCATEGORIES.map((sub) => (
                      <Link
                        key={sub.slug}
                        href={`/catalog/sub/${sub.slug}`}
                        onClick={() => setMegaOpen(false)}
                        className="group rounded-2xl bg-white/[0.04] p-3 ring-1 ring-inset ring-white/[0.06] transition-all hover:bg-white/[0.10] hover:ring-white/15"
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="text-xs font-bold text-white group-hover:text-track-soft transition-colors">
                            {sub.shortName}
                          </span>
                          <ArrowUpRight className="h-3 w-3 text-white/30 group-hover:text-track-soft transition-colors" />
                        </div>
                        <div className="mt-1 text-[11px] text-white/50 line-clamp-1">
                          {sub.keyMetrics[0]?.value}
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Отступ под парящий остров на внутренних страницах */}
      {!isHome && (
        <div
          aria-hidden="true"
          className={hasBanner ? "h-24 sm:h-28" : "h-[68px] sm:h-20"}
        />
      )}
    </>
  );
}
