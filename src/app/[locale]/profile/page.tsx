"use client";

import * as React from "react";
import { useRouter } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";
import { BottomNavigation } from "@/components/navigation/bottom-navigation";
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

export default function ProfileScreen() {
  const router = useRouter();
  const locale = useLocale();
  const isRtl = locale === "ar";
  const tAdmin = useTranslations("admin.entry");
  const { role: staffRole } = useAdminSession();

  const menuItems = [
    {
      id: "appointments",
      title_ar: "مواعيدي الطبية",
      title_en: "My Appointments",
      desc_ar: "استعراض وإدارة الحجوزات",
      desc_en: "View & manage bookings",
      icon: Calendar,
      color: "bg-cyan-500/10 text-cyan-400 border border-cyan-500/20",
      href: "/appointments",
    },
    {
      id: "health-records",
      title_ar: "السجلات والفحوصات",
      title_en: "Health Records",
      desc_ar: "نتائج الفحوصات والتقارير الطبية",
      desc_en: "Test results & reports",
      icon: Activity,
      color: "bg-purple-500/10 text-purple-400 border border-purple-500/20",
      href: "/health-records",
    },
    {
      id: "documents",
      title_ar: "المستندات والكتيبات",
      title_en: "My Documents",
      desc_ar: "الخطط العلاجية والتثقيفية",
      desc_en: "Forms, plans & brochures",
      icon: FileText,
      color: "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20",
      href: "/knowledge",
    },
    {
      id: "notifications",
      title_ar: "الإشعارات والتنبيهات",
      title_en: "Notifications",
      desc_ar: "تذكيرات المواعيد والجرعات",
      desc_en: "Alerts & appointment reminders",
      icon: Bell,
      color: "bg-orange-500/10 text-orange-400 border border-orange-500/20",
      href: "/notifications",
    },
    {
      id: "language",
      title_ar: "اللغة",
      title_en: "Language",
      desc_ar: "العربية / English",
      desc_en: "English / عربي",
      icon: Globe,
      color: "bg-pink-500/10 text-pink-400 border border-pink-500/20",
      href: "/language",
    },
    {
      id: "privacy",
      title_ar: "الخصوصية والبيانات",
      title_en: "Privacy & Data",
      desc_ar: "إدارة بياناتك وحقوق الخصوصية",
      desc_en: "Manage your information",
      icon: Shield,
      color: "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20",
      href: "/privacy",
    },
    {
      id: "help",
      title_ar: "المساعدة والدعم",
      title_en: "Help & Support",
      desc_ar: "الأسئلة الشائعة ومركز الاتصال",
      desc_en: "FAQs & contact center",
      icon: HelpCircle,
      color: "bg-slate-500/10 text-slate-400 border border-slate-500/20",
      href: "/help",
    },
  ];

  const { user, profile, isGuest, signOut } = useAuthStore();

  const handleLogout = async () => {
    await signOut();
    router.replace("/login");
  };

  const displayName = isGuest
    ? isRtl
      ? "زائر ديا-بايلوت"
      : "DiaPilot Guest"
    : profile?.full_name || user?.email?.split("@")[0] || (isRtl ? "مريض ديا-بايلوت" : "Patient");

  const avatarInitial = displayName.charAt(0).toUpperCase();

  const patientId = isGuest
    ? `#GUEST-${user?.id ? user.id.slice(0, 4).toUpperCase() : "VISITOR"}`
    : `#DM-${profile?.id ? profile.id.slice(0, 4).toUpperCase() : "2847"}`;

  const diabetesLabels: Record<string, { ar: string; en: string }> = {
    type1: { ar: "السكري من النوع 1", en: "Type 1 Diabetes" },
    type2: { ar: "السكري من النوع 2", en: "Type 2 Diabetes" },
    gestational: { ar: "سكري الحمل", en: "Gestational Diabetes" },
    pre: { ar: "ما قبل السكري", en: "Pre-diabetes" },
    other: { ar: "حالة أخرى", en: "Other Condition" },
  };

  const diabetesTag = isGuest
    ? isRtl
      ? "وضع التصفح كزائر"
      : "Guest Visitor Mode"
    : profile?.diabetes_type && diabetesLabels[profile.diabetes_type]
    ? isRtl
      ? diabetesLabels[profile.diabetes_type].ar
      : diabetesLabels[profile.diabetes_type].en
    : isRtl
    ? "متابع للسكري"
    : "Diabetes Care";

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white relative overflow-y-auto no-scrollbar select-none pb-[max(7rem,calc(5.5rem+env(safe-area-inset-bottom,0px)))]">
      {/* Top Profile Header */}
      <div className="relative w-full pt-[max(1.25rem,env(safe-area-inset-top,0px))] px-6 pb-5 bg-gradient-to-b from-brand-teal via-brand-blue to-brand-dark-blue z-20 flex-shrink-0 select-none overflow-hidden">
        {/* Top Row: User Details & Logout Button */}
        <div className="relative z-10 flex items-start justify-between gap-3">
          <div className="flex items-center gap-3.5 min-w-0">
            <div className="size-16 rounded-lg bg-white/20 border-2 border-white/35 flex items-center justify-center text-2xl font-black text-white backdrop-blur-md flex-shrink-0">
              {avatarInitial}
            </div>
            <div className="space-y-0.5 min-w-0">
              <h1 className="text-lg font-black text-white leading-tight truncate">
                {displayName}
              </h1>
              <p className="text-xs text-cyan-100/60 font-medium">
                {patientId}
              </p>
              <div className="flex items-center gap-2 pt-1 flex-wrap">
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white/15 text-white border border-white/20 backdrop-blur-sm">
                  {diabetesTag}
                </span>
                <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-400/20 text-emerald-300 border border-white/20 backdrop-blur-sm flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  {isGuest
                    ? isRtl
                      ? "زائر"
                      : "Guest"
                    : isRtl
                    ? "نشط"
                    : "Active"}
                </span>
              </div>
            </div>
          </div>

          {/* Top-Right Logout Button */}
          <button
            onClick={handleLogout}
            className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 border border-white/20 flex items-center justify-center text-white/90 hover:text-white transition-all cursor-pointer backdrop-blur-md active:scale-95 shadow-sm flex-shrink-0"
            title={isRtl ? "تسجيل الخروج" : "Log Out"}
            aria-label={isRtl ? "تسجيل الخروج" : "Log Out"}
          >
            <LogOut className="w-4 h-4 rtl:-scale-x-100" />
          </button>
        </div>

        {/* 3 Metrics Cards */}
        <div className="relative z-10 grid grid-cols-3 gap-2.5 mt-4">
          <div className="rounded-lg bg-white/15 border border-white/20 p-2.5 text-center backdrop-blur-md">
            <span className="text-base font-black text-white block leading-tight">
              12
            </span>
            <span className="text-[10px] text-cyan-100/40 font-medium">
              {isRtl ? "المواعيد" : "Appointments"}
            </span>
          </div>

          <div className="rounded-lg bg-white/15 border border-white/20 p-2.5 text-center backdrop-blur-md">
            <span className="text-base font-black text-white block leading-tight">
              3
            </span>
            <span className="text-[10px] text-cyan-100/40 font-medium">
              {isRtl ? "الخطط النشطة" : "Active Plans"}
            </span>
          </div>

          <div className="rounded-lg bg-white/15 border border-white/20 p-2.5 text-center backdrop-blur-md">
            <span className="text-base font-black text-white block leading-tight">
              8.2%
            </span>
            <span className="text-[10px] text-cyan-100/40 font-medium">
              {isRtl ? "آخر تراكمي" : "Last HbA1c"}
            </span>
          </div>
        </div>
      </div>

      {/* Guest Mode Conversion Banner */}
      {isGuest && (
        <div className="mx-5 mt-4 p-4 rounded-xl bg-gradient-to-r from-brand-teal/15 via-brand-blue/15 to-brand-card border border-brand-teal/30 flex items-center justify-between gap-3 shadow-lg">
          <div className="space-y-1 min-w-0">
            <h3 className="text-xs font-bold text-brand-teal flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5 shrink-0" />
              <span>{isRtl ? "تفعيل السجل الطبي الكامل" : "Enable Full Health Records"}</span>
            </h3>
            <p className="text-[11px] text-slate-300 leading-snug">
              {isRtl
                ? "سجّل حسابك الآن لحفظ محادثات الذكاء الاصطناعي ومواعيدك الطبية."
                : "Sign up now to sync and save your AI consultations and clinic visits."}
            </p>
          </div>
          <button
            onClick={() => router.push("/register")}
            className="px-3.5 py-2 rounded-lg bg-brand-teal hover:bg-brand-cyan text-brand-dark text-xs font-bold shrink-0 transition-all cursor-pointer shadow-md active:scale-95"
          >
            {isRtl ? "إنشاء حساب" : "Sign Up"}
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

        {menuItems.map((item) => (
          <div
            key={item.id}
            onClick={() => router.push(item.href as any)}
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
                  {isRtl ? item.title_ar : item.title_en}
                </h4>
                <span className="text-xs text-slate-400 mt-0.5 truncate">
                  {isRtl ? item.desc_ar : item.desc_en}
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

