"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { BookOpen, LayoutDashboard, LayoutGrid, Users } from "lucide-react";
import { PageHeader, type PageHeaderProps } from "@/components/navigation/page-header";
import {
  BottomNavigation,
  type BottomNavigationTab,
} from "@/components/navigation/bottom-navigation";
import { DemoDataNotice } from "@/components/admin/demo-data-notice";
import { useAdminSession } from "@/lib/admin/use-admin-session";
import { PERMISSIONS } from "@/lib/admin/workflow";
import { cn } from "@/lib/utils";

export interface AdminScreenProps {
  header: Omit<PageHeaderProps, "brandTag">;
  children: React.ReactNode;
  /** Sticky bar shown instead of the admin tab bar (editor screens). */
  actionBar?: React.ReactNode;
  className?: string;
}

/** Shared layout for every admin screen: header, scrollable content, tab bar or action bar. */
export const AdminScreen: React.FC<AdminScreenProps> = ({
  header,
  children,
  actionBar,
  className,
}) => {
  const t = useTranslations("admin");
  const { isMock } = useAdminSession();

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white relative overflow-y-auto no-scrollbar select-none pb-[max(7.5rem,calc(6rem+env(safe-area-inset-bottom,0px)))]">
      <PageHeader brandTag={t("brandTag")} theme="slate" {...header} />
      <div className={cn("px-5 pt-4 space-y-4", className)}>
        {/* Mock mode has its own card. Remove this notice once lib/api/admin.ts calls the real API. */}
        {!isMock && <DemoDataNotice />}
        {children}
      </div>
      {actionBar ?? <AdminBottomNavigation />}
    </div>
  );
};

function AdminBottomNavigation() {
  const t = useTranslations("admin.nav");
  const { role } = useAdminSession();

  const tabs: BottomNavigationTab[] = [
    { key: "overview", label: t("overview"), href: "/admin", icon: LayoutDashboard, exactMatch: true },
    { key: "services", label: t("services"), href: "/admin/services", icon: LayoutGrid },
    { key: "articles", label: t("articles"), href: "/admin/articles", icon: BookOpen },
  ];
  if (role && PERMISSIONS[role].manageRoles) {
    tabs.push({ key: "users", label: t("users"), href: "/admin/users", icon: Users });
  }

  return <BottomNavigation tabs={tabs} />;
}

/** Sticky bottom container for editor actions; matches the bottom navigation surface. */
export const AdminActionBar: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="fixed bottom-0 left-0 right-0 z-40 bg-brand-dark/95 backdrop-blur-2xl border-t border-brand-border px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom,0px))]">
    <div className="max-w-md mx-auto flex flex-col gap-2">{children}</div>
  </div>
);
