"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/navigation/page-header";
import { Switch } from "@/components/ui/switch";
import { Trash2, ArrowRight } from "lucide-react";
import { AppleEmoji } from "@/components/ui/apple-emoji";

const PRIVACY_KEYS = ["analytics", "personalisation", "thirdParty", "marketing"] as const;

export default function PrivacyScreen() {
  const t = useTranslations("privacy");
  const tCommon = useTranslations("common");

  const [privacySettings, setPrivacySettings] = React.useState({
    analytics: true,
    personalisation: true,
    thirdParty: false,
    marketing: false,
  });

  const toggleSetting = (key: keyof typeof privacySettings) => {
    setPrivacySettings((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white relative overflow-y-auto no-scrollbar select-none pb-[max(2.5rem,env(safe-area-inset-bottom,0px))]">
      {/* Top Header */}
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        brandTag={tCommon("brandTag")}
        showBack={true}
        fallbackHref="/profile"
        theme="amber"
        watermark={<AppleEmoji name="lock" size={80} />}
      />

      {/* Main Content Area */}
      <div className="px-5 space-y-3.5 pt-4">
        {/* Toggle Items */}
        {PRIVACY_KEYS.map((key) => (
          <div
            key={key}
            className="w-full rounded-lg bg-brand-card border border-brand-border p-4 flex items-center justify-between gap-3"
          >
            <div className="flex flex-col min-w-0 pr-2">
              <h4 className="text-sm font-bold text-white leading-tight">
                {t(`items.${key}.title`)}
              </h4>
              <span className="text-xs text-slate-400 mt-1">
                {t(`items.${key}.description`)}
              </span>
            </div>

            <Switch
              checked={privacySettings[key]}
              onCheckedChange={() => toggleSetting(key)}
              aria-label={t(`items.${key}.title`)}
              className="data-[state=checked]:bg-brand-teal cursor-pointer"
            />
          </div>
        ))}

        {/* Delete Account Danger Box */}
        <div className="rounded-lg bg-rose-950/20 border border-rose-900/40 p-5 space-y-3 mt-4">
          <div>
            <h4 className="text-sm font-bold text-rose-300">
              {t("deleteTitle")}
            </h4>
            <p className="text-xs text-rose-200/70 mt-1 leading-relaxed">
              {t("deleteDescription")}
            </p>
          </div>

          <button
            type="button"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-rose-900/40 hover:bg-rose-900/60 border border-rose-700/50 text-rose-200 text-xs font-bold transition-all cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-400" />
            <span>{t("requestDeletion")}</span>
            <ArrowRight className="w-3 h-3 rtl:rotate-180" />
          </button>
        </div>
      </div>
    </div>
  );
}
