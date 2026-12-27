"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { PageHeader } from "@/components/navigation/page-header";
import { EmptyState } from "@/components/feedback/empty-state";
import { AppleEmoji } from "@/components/ui/apple-emoji";
import { mockDocumentSections } from "@/lib/mocks/documents";
import { ArrowRight } from "lucide-react";

export default function MyDocumentsScreen() {
  const locale = useLocale();
  const isRtl = locale === "ar";
  const t = useTranslations("documents");
  const tCommon = useTranslations("common");

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white relative overflow-y-auto no-scrollbar select-none pb-[max(2.5rem,env(safe-area-inset-bottom,0px))]">
      {/* Top Header matching Figma Cyan theme */}
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        brandTag={tCommon("brandTag")}
        showBack={true}
        fallbackHref="/profile"
        theme="emerald"
        watermark={<AppleEmoji name="documents" size={80} />}
      />

      {/* Main Content Area */}
      <div className="px-5 space-y-6 pt-4">
        {mockDocumentSections.length === 0 && (
          <EmptyState title={t("emptyTitle")} description={t("emptyDescription")} />
        )}
        {mockDocumentSections.map((section) => (
          <div key={section.id} className="space-y-2.5">
            <h3 className="text-xs font-bold tracking-[2px] text-slate-400 uppercase px-1">
              {t(`sections.${section.id}`)}
            </h3>

            <div className="space-y-2.5">
              {section.items.map((item) => (
                <div
                  key={item.id}
                  className="w-full rounded-lg bg-brand-card hover:bg-brand-card-light border border-brand-border hover:border-brand-teal/40 p-3.5 flex items-center justify-between gap-3 shadow-sm transition-all active:scale-[0.99] cursor-pointer group"
                >
                  {/* Left: Emoji Container & Title */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center flex-shrink-0">
                      <AppleEmoji name={item.icon} size={20} />
                    </div>
                    <div className="flex flex-col min-w-0">
                      <h4 className="text-sm font-bold text-white leading-tight truncate">
                        {isRtl ? item.title_ar : item.title_en}
                      </h4>
                      <span className="text-xs text-slate-400 mt-0.5 font-normal">
                        {isRtl ? item.size_ar : item.size_en}
                      </span>
                    </div>
                  </div>

                  {/* Right: Circular Arrow Pill */}
                  <div className="w-7 h-7 rounded-full bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center flex-shrink-0 transition-colors group-hover:bg-emerald-500/25">
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-400 rtl:rotate-180" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
