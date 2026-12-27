"use client";

import * as React from "react";
import { useRouter } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { PageHeader } from "@/components/navigation/page-header";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { AppointmentCard } from "@/components/cards/appointment-card";
import { Calendar, Plus } from "lucide-react";
import { cn } from "@/lib/utils";
import { AppleEmoji } from "@/components/ui/apple-emoji";
import { EmptyState } from "@/components/feedback/empty-state";

interface AppointmentItem {
  id: string;
  title_ar: string;
  title_en: string;
  doctor_ar: string;
  doctor_en: string;
  facility_ar: string;
  facility_en: string;
  date_ar: string;
  date_en: string;
  time_ar: string;
  time_en: string;
  status: "confirmed" | "pending" | "completed";
  statusText_ar: string;
  statusText_en: string;
}

export default function AppointmentsScreen() {
  const router = useRouter();
  const locale = useLocale();
  const isRtl = locale === "ar";
  const t = useTranslations("appointments");
  const tCommon = useTranslations("common");

  const [activeTab, setActiveTab] = React.useState<"upcoming" | "past">("upcoming");

  // No appointments source yet. Real data arrives when the backend exposes it;
  // until then every user sees an empty state rather than invented records.
  const upcomingAppointments: AppointmentItem[] = [];
  const pastAppointments: AppointmentItem[] = [];

  const list = activeTab === "upcoming" ? upcomingAppointments : pastAppointments;

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white relative overflow-y-auto no-scrollbar select-none pb-[max(2.5rem,env(safe-area-inset-bottom,0px))]">
      {/* Top Header */}
      <PageHeader
        title={t("title")}
        subtitle={t("subtitle")}
        brandTag={tCommon("brandTag")}
        showBack={true}
        fallbackHref="/services"
        theme="purple"
        watermark={<AppleEmoji name="calendar" size={80} />}
        rightAction={
          <button
            type="button"
            onClick={() => router.push("/chat")}
            className="flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur-md hover:bg-white/25 border border-white/20 text-xs font-bold text-white transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>{t("book")}</span>
          </button>
        }
      />

      {/* Main Content Area */}
      <div className="px-5 space-y-4 pt-4">
        {/* Tab Segment Controls */}
        <div className="grid grid-cols-2 p-1 rounded-full bg-brand-card border border-brand-border">
          <button
            type="button"
            onClick={() => setActiveTab("upcoming")}
            className={cn(
              "py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer",
              activeTab === "upcoming"
                ? "bg-[linear-gradient(140deg,_#A78BFA_3.67%,_#3730A3_96.33%)] text-white"
                : "text-slate-400 hover:text-slate-200"
            )}
          >
            {t("upcoming")}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("past")}
            className={cn(
              "py-2.5 rounded-full text-xs sm:text-sm font-bold transition-all duration-200 cursor-pointer",
              activeTab === "past"
                ? "bg-[linear-gradient(140deg,_#A78BFA_3.67%,_#3730A3_96.33%)] text-white"
                : "text-slate-400 hover:text-slate-200"
            )}
          >
            {t("past")}
          </button>
        </div>

        {/* Appointment Cards List */}
        {list.length > 0 ? (
          <div className="space-y-3 pt-1">
            {list.map((apt) => (
              <AppointmentCard
                key={apt.id}
                title={isRtl ? apt.title_ar : apt.title_en}
                facility={`${isRtl ? apt.doctor_ar : apt.doctor_en} • ${isRtl ? apt.facility_ar : apt.facility_en}`}
                date={isRtl ? apt.date_ar : apt.date_en}
                time={isRtl ? apt.time_ar : apt.time_en}
                status={apt.status}
                statusText={isRtl ? apt.statusText_ar : apt.statusText_en}
              />
            ))}
          </div>
        ) : (
          <EmptyState
            className="py-10"
            title={activeTab === "upcoming" ? t("emptyUpcoming") : t("emptyPast")}
            description={t("emptyDescription")}
          />
        )}

        {/* Book New Appointment CTA Button */}
        <div className="pt-4">
          <PrimaryButton
            onClick={() => router.push("/chat")}
            leftIcon={<Calendar className="w-5 h-5" />}
            fullWidth
            className="bg-[linear-gradient(140deg,#A78BFA_3.67%,#3730A3_96.33%)]"
          >
            {t("bookNew")}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
}
