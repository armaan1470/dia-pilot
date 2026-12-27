"use client";

import * as React from "react";
import { useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/navigation/page-header";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { MessageSquare, Phone, Mail, MapPin } from "lucide-react";
import { AppleEmoji } from "@/components/ui/apple-emoji";

const FAQ_KEYS = ["booking", "highGlucose", "humanSupport", "updateInfo", "clinicHours"] as const;

export default function HelpScreen() {
  const router = useRouter();
  const t = useTranslations("help");
  const tCommon = useTranslations("common");

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white relative overflow-y-auto no-scrollbar select-none pb-[max(2.5rem,env(safe-area-inset-bottom,0px))]">
      {/* Top Header */}
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        brandTag={tCommon("brandTag")}
        showBack={true}
        fallbackHref="/profile"
        theme="slate"
        watermark={<AppleEmoji name="question" size={80} />}
      />

      {/* Main Content Area */}
      <div className="px-5 space-y-5 pt-4">
        {/* 4 Quick Action Cards (2x2 Grid) */}
        <div className="grid grid-cols-2 gap-3">
          {/* Chat Now */}
          <div
            onClick={() => router.push("/chat")}
            className="rounded-lg bg-gradient-to-br from-brand-teal via-brand-blue to-brand-dark-blue p-4 flex flex-col justify-between h-28 cursor-pointer active:scale-95 transition-all shadow-md"
          >
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <MessageSquare className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                {t("chatTitle")}
              </h4>
              <span className="text-[11px] text-cyan-100">
                {t("chatSubtitle")}
              </span>
            </div>
          </div>

          {/* Call Us */}
          <a
            href="tel:+9668001234567"
            className="rounded-lg bg-gradient-to-br from-[#06B6D4] to-[#0284C7] p-4 flex flex-col justify-between h-28 cursor-pointer active:scale-95 transition-all shadow-md"
          >
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                {t("callTitle")}
              </h4>
              <span className="text-[11px] text-cyan-100">
                {t("callSubtitle")}
              </span>
            </div>
          </a>

          {/* Email */}
          <a
            href="mailto:support@diapilot.sa"
            className="rounded-lg bg-gradient-to-br from-[#10B981] to-[#059669] p-4 flex flex-col justify-between h-28 cursor-pointer active:scale-95 transition-all shadow-md"
          >
            <div className="w-8 h-8 rounded-xl bg-white/20 flex items-center justify-center text-white">
              <Mail className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                {t("emailTitle")}
              </h4>
              <span className="text-[11px] text-emerald-100">
                {t("emailSubtitle")}
              </span>
            </div>
          </a>

          {/* Visit Us */}
          <div
            onClick={() => router.push("/services/diabetes-care")}
            className="rounded-lg bg-brand-card border border-brand-border p-4 flex flex-col justify-between h-28 cursor-pointer active:scale-95 transition-all shadow-md"
          >
            <div className="w-8 h-8 rounded-xl bg-white/10 flex items-center justify-center text-brand-teal">
              <MapPin className="w-4 h-4" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-white">
                {t("visitTitle")}
              </h4>
              <span className="text-[11px] text-slate-400">
                {t("visitSubtitle")}
              </span>
            </div>
          </div>
        </div>

        {/* FAQs Accordion */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold tracking-wider text-slate-400 uppercase px-1">
            {t("faqTitle")}
          </h3>

          <Accordion className="space-y-2.5">
            {FAQ_KEYS.map((key) => (
              <AccordionItem
                key={key}
                value={key}
                className="rounded-lg bg-brand-card border border-brand-border px-4 py-1 border-none shadow-sm"
              >
                <AccordionTrigger className="text-xs sm:text-sm font-bold text-white hover:no-underline py-3 text-left rtl:text-right">
                  {t(`faqs.${key}.question`)}
                </AccordionTrigger>
                <AccordionContent className="text-xs text-slate-300 leading-relaxed pb-3 pt-1 border-t border-brand-border/40">
                  {t(`faqs.${key}.answer`)}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </div>
    </div>
  );
}
