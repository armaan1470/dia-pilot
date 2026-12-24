"use client";

import * as React from "react";
import { NextIntlClientProvider, useLocale, useTranslations, type AbstractIntlMessages } from "next-intl";
import { X } from "lucide-react";
import { IconButton } from "@/components/buttons/icon-button";
import { SegmentedControl } from "@/components/inputs/segmented-control";
import { cn } from "@/lib/utils";
import arMessages from "../../../messages/ar.json";
import enMessages from "../../../messages/en.json";

type PreviewLocale = "ar" | "en";

const MESSAGES: Record<PreviewLocale, AbstractIntlMessages> = { ar: arMessages, en: enMessages };

export interface ContentPreviewProps {
  onClose: () => void;
  /** Renders the public screen; called inside the preview locale's i18n context. */
  children: (locale: PreviewLocale) => React.ReactNode;
}

/**
 * Full-screen preview of a public screen in Arabic/RTL or English/LTR, independent of the
 * admin's own locale (plan WS2.8).
 */
export const ContentPreview: React.FC<ContentPreviewProps> = ({ onClose, children }) => {
  const t = useTranslations("admin");
  const adminLocale = useLocale() as PreviewLocale;
  const [locale, setLocale] = React.useState<PreviewLocale>(adminLocale);

  React.useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [onClose]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("preview.title")}
      className="fixed inset-0 z-50 bg-brand-dark overflow-y-auto overscroll-contain no-scrollbar"
    >
      <div className="sticky top-0 z-50 bg-brand-dark/95 backdrop-blur-2xl border-b border-brand-border px-4 pt-[max(0.75rem,env(safe-area-inset-top,0px))] pb-3 flex items-center gap-3">
        <IconButton
          icon={<X className="w-4.5 h-4.5" />}
          size="sm"
          variantStyle="solid"
          onClick={onClose}
          aria-label={t("preview.close")}
        />
        <div className="flex flex-col min-w-0 flex-1">
          <span className="text-sm font-bold text-white leading-tight">{t("preview.title")}</span>
          <span className="text-[11px] text-slate-400 truncate">{t("preview.hint")}</span>
        </div>
        <SegmentedControl<PreviewLocale>
          ariaLabel={t("editor.language")}
          size="sm"
          className="w-36 flex-shrink-0"
          value={locale}
          onChange={setLocale}
          options={[
            { value: "ar", label: t("editor.arabic") },
            { value: "en", label: t("editor.english") },
          ]}
        />
      </div>

      <NextIntlClientProvider locale={locale} messages={MESSAGES[locale]}>
        <div
          dir={locale === "ar" ? "rtl" : "ltr"}
          lang={locale}
          className={cn("flex flex-col", locale === "ar" ? "font-cairo" : "font-jakarta")}
        >
          {children(locale)}
        </div>
      </NextIntlClientProvider>
    </div>
  );
};
