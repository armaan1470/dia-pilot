"use client";

import * as React from "react";
import { useRouter } from "@/i18n/routing";
import { useTranslations } from "next-intl";
import { BottomNavigation } from "@/components/navigation/bottom-navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuthStore } from "@/lib/auth/auth-store";
import { useAdminSession } from "@/lib/admin/use-admin-session";
import {
  Calendar,
  Activity,
  FileText,
  Bell,
  Globe,
  Shield,
  HelpCircle,
  LogOut,
  ChevronRight,
  UserCheck,
  ShieldCheck,
} from "lucide-react";

const MENU_ITEMS = [
  {
    key: "appointments",
    icon: Calendar,
    color: "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20",
    href: "/appointments",
  },
  {
    key: "healthRecords",
    icon: Activity,
    color: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
    href: "/health-records",
  },
  {
    key: "documents",
    icon: FileText,
    color: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
    href: "/knowledge",
  },
  {
    key: "notifications",
    icon: Bell,
    color: "bg-orange-500/10 text-orange-400 border border-orange-500/20",
    href: "/notifications",
  },
  {
    key: "language",
    icon: Globe,
    color: "bg-pink-500/10 text-pink-400 border border-pink-500/20",
    href: "/language",
  },
  {
    key: "privacy",
    icon: Shield,
    color: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20",
    href: "/privacy",
  },
  {
    key: "help",
    icon: HelpCircle,
    color: "bg-slate-500/10 text-slate-400 border border-slate-500/20",
    href: "/help",
  },
] as const;

export default function ProfileScreen() {
  const router = useRouter();
  const t = useTranslations("profile");
  const tAdmin = useTranslations("admin.entry");
  const { role: staffRole } = useAdminSession();

  const { user, profile, isGuest, isLoading, signOut } = useAuthStore();

  const handleLogout = async () => {
    await signOut();
    router.replace("/login");
  };

  const displayName = isGuest
    ? t("guestName")
    : profile?.full_name || user?.email?.split("@")[0] || t("patientName");

  const avatarInitial = displayName.charAt(0).toUpperCase();

  const patientId = user
    ? `#${isGuest ? "GUEST" : "DM"}-${user.id.slice(0, 4).toUpperCase()}`
    : null;

  const diabetesTag = isGuest
    ? t("guestMode")
    : profile?.diabetes_type
    ? t(`diabetes.${profile.diabetes_type}`)
    : t("defaultTag");

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white relative overflow-y-auto no-scrollbar select-none pb-[max(7rem,calc(5.5rem+env(safe-area-inset-bottom,0px)))]">
      {/* Top Profile Header */}
      <div className="relative w-full pt-[max(1.25rem,env(safe-area-inset-top,0px))] px-6 pb-5 bg-gradient-to-b from-brand-teal via-brand-blue to-brand-dark-blue z-20 flex-shrink-0 select-none overflow-hidden">
        {/* Top Row: User Details & Logout Button */}
        <div className="relative z-10 flex items-start justify-between gap-3">
          {isLoading ? (
            <div role="status" aria-busy="true" className="flex items-center gap-3.5 min-w-0">
              <span className="sr-only">{t("loading")}</span>
              <Skeleton className="size-16 rounded-lg bg-white/20 flex-shrink-0" />
              <div className="space-y-2">
                <Skeleton className="h-5 w-36 bg-white/25" />
                <Skeleton className="h-3 w-20 bg-white/20" />
                <Skeleton className="h-5 w-28 rounded-full bg-white/20" />
              </div>
            </div>
          ) : (
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="size-16 rounded-lg bg-white/20 border-2 border-white/35 flex items-center justify-center text-2xl font-black text-white backdrop-blur-md flex-shrink-0">
                {avatarInitial}
              </div>
              <div className="space-y-0.5 min-w-0">
                <h1 className="text-lg font-black text-white leading-tight truncate">
                  {displayName}
                </h1>
                {patientId && (
                  <p className="text-xs text-cyan-100/60 font-medium">
                    {patientId}
                  </p>
                )}
                <div className="flex items-center gap-2 pt-1 flex-wrap">
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-white border border-white/20 backdrop-blur-sm">
                    {diabetesTag}
                  </span>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-white/20 backdrop-blur-sm flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    {isGuest ? t("statusGuest") : t("statusActive")}
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Top-Right Logout Button */}
          <button
            onClick={handleLogout}
            className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center text-white/90 hover:text-white transition-all cursor-pointer backdrop-blur-md active:scale-95 shadow-sm flex-shrink-0"
            title={t("logout")}
            aria-label={t("logout")}
          >
            <LogOut className="w-4 h-4 rtl:-scale-x-100" />
          </button>
        </div>

        {/* Summary metrics (appointments, plans, HbA1c) will return here once the
            backend exposes real figures. The invented numbers were removed so no
            user — guests included — sees fake health data. */}
      </div>

      {/* Guest Mode Conversion Banner */}
      {isGuest && (
        <div className="mx-5 mt-4 p-4 rounded-xl bg-gradient-to-r from-brand-teal/15 via-brand-blue/15 to-brand-card border border-brand-teal/30 flex items-center justify-between gap-3 shadow-lg">
          <div className="space-y-1 min-w-0">
            <h3 className="text-xs font-bold text-brand-teal flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 shrink-0" />
              <span>{t("upgradeTitle")}</span>
            </h3>
            <p className="text-[11px] text-slate-300 leading-snug">
              {t("upgradeDescription")}
            </p>
          </div>
          <button
            onClick={() => router.push("/register")}
            className="px-3.5 py-2 rounded-lg bg-brand-teal hover:bg-brand-cyan text-brand-dark text-xs font-bold shrink-0 transition-all cursor-pointer shadow-md active:scale-95"
          >
            {t("signUp")}
          </button>
        </div>
      )}

      {/* Profile Menu List */}
      <div className="px-5 space-y-2.5 pt-3">
        {/* Admin panel entry: staff roles only */}
        {staffRole && (
          <div
            onClick={() => router.push("/admin")}
            className="w-full rounded-lg bg-brand-card hover:bg-brand-card-light border border-brand-teal/30 hover:border-brand-teal/50 p-3.5 flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] transition-all shadow-sm group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 bg-brand-teal/10 text-brand-teal border border-brand-teal/20">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div className="flex flex-col min-w-0">
                <h4 className="text-sm font-bold text-white leading-tight truncate">
                  {tAdmin("title")}
                </h4>
                <span className="text-xs text-slate-400 mt-0.5 truncate">
                  {tAdmin("description")}
                </span>
              </div>
            </div>

            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 rtl:rotate-180 transition-colors flex-shrink-0" />
          </div>
        )}

        {MENU_ITEMS.map((item) => (
          <div
            key={item.key}
            onClick={() => router.push(item.href)}
            className="w-full rounded-lg bg-brand-card hover:bg-brand-card-light border border-brand-border hover:border-brand-teal/40 p-3.5 flex items-center justify-between gap-3 cursor-pointer active:scale-[0.99] transition-all shadow-sm group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div
                className={`w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0 ${item.color}`}
              >
                <item.icon className="w-5 h-5" />
              </div>
              <div className="flex flex-col min-w-0">
                <h4 className="text-sm font-bold text-white leading-tight truncate">
                  {t(`menu.${item.key}.title`)}
                </h4>
                <span className="text-xs text-slate-400 mt-0.5 truncate">
                  {t(`menu.${item.key}.description`)}
                </span>
              </div>
            </div>

            <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 rtl:rotate-180 transition-colors flex-shrink-0" />
          </div>
        ))}
      </div>

      {/* Persistent Bottom Navigation */}
      <BottomNavigation />
    </div>
  );
}

