"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { PageHeader } from "@/components/navigation/page-header";
import { Switch } from "@/components/ui/switch";
import { AppleEmoji } from "@/components/ui/apple-emoji";

const NOTIFICATION_KEYS = [
  "appointments",
  "medication",
  "healthTips",
  "newMessages",
  "system",
  "emailDigest",
] as const;

export default function NotificationsScreen() {
  const t = useTranslations("notifications");
  const tCommon = useTranslations("common");

  const [settings, setSettings] = React.useState({
    appointments: true,
    medication: true,
    healthTips: false,
    newMessages: true,
    system: true,
    emailDigest: false,
  });

  const toggleSetting = (key: keyof typeof settings) => {
    setSettings((prev) => ({ ...prev, [key]: !prev[key] }));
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
        theme="orange"
        watermark={<AppleEmoji name="bell" size={80} />}
      />

      {/* Main Content Area */}
      <div className="px-5 space-y-3 pt-4">
        {NOTIFICATION_KEYS.map((key) => (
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
              checked={settings[key]}
              onCheckedChange={() => toggleSetting(key)}
              aria-label={t(`items.${key}.title`)}
              className="data-[state=checked]:bg-brand-teal cursor-pointer"
            />
          </div>
        ))}
      </div>
    </div>
  );
}
