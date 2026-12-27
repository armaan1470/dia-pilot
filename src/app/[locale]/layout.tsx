import type { Metadata, Viewport } from "next";
import { Cairo, Inter, Plus_Jakarta_Sans } from "next/font/google";
import { notFound } from "next/navigation";
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server";
import { NextIntlClientProvider } from "next-intl";
import { routing } from "@/i18n/routing";
import { DesktopOnlyNotice } from "@/components/layout/desktop-only-notice";
import { AuthProvider } from "@/components/providers/auth-provider";
import { QueryProvider } from "@/components/providers/query-provider";
import "../globals.css";

const cairo = Cairo({
  subsets: ["arabic", "latin"],
  variable: "--font-cairo",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
  weight: ["400", "500", "600", "700", "800"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
  weight: ["400", "500", "600", "700"],
});

export async function generateMetadata({
  params,
}: Pick<LocaleLayoutProps, "params">): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({
    locale: locale === "en" ? "en" : "ar",
    namespace: "common",
  });

  return {
    title: `${t("appName")} — ${t("appTagline")}`,
    description: t("metaDescription"),
    appleWebApp: {
      capable: true,
      statusBarStyle: "black-translucent",
      title: t("appName"),
    },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 1,
  userScalable: false,
  viewportFit: "cover",
  themeColor: "#0C1829",
};

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

interface LocaleLayoutProps {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}

export default async function LocaleLayout({
  children,
  params,
}: LocaleLayoutProps) {
  const { locale } = await params;

  if (!routing.locales.includes(locale as "ar" | "en")) {
    notFound();
  }

  setRequestLocale(locale);
  const messages = await getMessages();
  const isRtl = locale === "ar";

  return (
    <html
      lang={locale}
      dir={isRtl ? "rtl" : "ltr"}
      className={`${cairo.variable} ${inter.variable} ${plusJakarta.variable} min-h-[100dvh] antialiased dark`}
    >
      <body
        className={`min-h-[100dvh] md:h-screen md:max-h-screen md:overflow-hidden bg-brand-dark text-white flex flex-col font-sans select-none overflow-x-hidden ${
          isRtl ? "font-cairo" : "font-jakarta"
        }`}
      >
        <NextIntlClientProvider messages={messages} locale={locale}>
          <QueryProvider>
            {/* 1. Desktop & Tablet View (>= 640px / md): Dedicated Banking-Grade M-Site Notice Screen */}
            <DesktopOnlyNotice />

            {/* 2. Mobile View (< 640px / md): Pure Mobile Application Shell */}
            <AuthProvider>
              <main className="flex md:hidden flex-col w-full min-h-[100dvh] bg-brand-dark relative overflow-x-hidden">
                {children}
              </main>
            </AuthProvider>
          </QueryProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
