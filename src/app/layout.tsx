import type { Metadata, Viewport } from "next";
import "@fontsource-variable/manrope";
import "@fontsource-variable/jetbrains-mono";
import "./globals.css";
import { StoreProvider } from "@/context/StoreContext";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { MobileBottomNav } from "@/components/MobileBottomNav";
import { CartDrawer } from "@/components/CartDrawer";
import { LeadModal, GlobalWidgets } from "@/components/LeadModal";
import { JsonLd } from "@/components/JsonLd";
import { getOrganizationSchema, getWebsiteSchema } from "@/lib/seo";
import { SITE_CONFIG } from "@/config/site";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0B0F14",
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_CONFIG.url),
  title: {
    default:
      "N7 CONSTRUCTION — Спортивные покрытия, падел-корты и светодиодное освещение",
    template: "%s",
  },
  description:
    "Каталог N7 CONSTRUCTION: рулонные ПВХ-покрытия (Y-*6170, Y14155S, A-*9180, A-*9160, A-65160, 2 мм, печать под заказ), спортивный паркет, модульные покрытия (SES Elite, E630, FLEX 16, DL, Pearl Asterisk), беговые дорожки, пиклбол, дренажный настил 3816–3819, падел-корты PD001–PD008 и прожекторы N7 TITAN, VEKTOR, KRON, KORT.",
  applicationName: SITE_CONFIG.name,
  category: "construction",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru-KZ">
      <body className="font-sans antialiased bg-canvas text-ink min-h-screen flex flex-col">
        <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-xl focus:bg-white focus:px-4 focus:py-3 focus:font-bold focus:text-ink focus:shadow-lg">Перейти к основному содержимому</a>
        <JsonLd data={[getOrganizationSchema(), getWebsiteSchema()]} />
        <StoreProvider>
          <Header />
          <main id="main-content" tabIndex={-1} className="flex-1">
            {children}
          </main>
          <Footer />
          <MobileBottomNav />
          <CartDrawer />
          <LeadModal />
          <GlobalWidgets />
        </StoreProvider>
      </body>
    </html>
  );
}
