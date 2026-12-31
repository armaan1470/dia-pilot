"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { BarChart3, Files, House, Users, type LucideIcon } from "lucide-react";
import { Link, usePathname } from "@/i18n/routing";
import { CONTENT_KINDS } from "@/lib/admin/content-items";
import { useAdminSession } from "@/lib/admin/use-admin-session";
import { canManageStaff } from "@/lib/admin/workflow";
import { cn } from "@/lib/utils";

interface Tab {
  key: "home" | "content" | "analytics" | "staff";
  href: string;
  icon: LucideIcon;
  isActive: (pathname: string) => boolean;
}

const TABS: Tab[] = [
  { key: "home", href: "/admin", icon: House, isActive: (path) => path === "/admin" },
  {
    key: "content",
    href: "/admin/services",
    icon: Files,
    isActive: (path) => CONTENT_KINDS.some((kind) => path.startsWith(`/admin/${kind}`)),
  },
  {
    key: "analytics",
    href: "/admin/analytics",
    icon: BarChart3,
    isActive: (path) => path.startsWith("/admin/analytics"),
  },
  {
    key: "staff",
    href: "/admin/staff",
    icon: Users,
    isActive: (path) => path.startsWith("/admin/staff"),
  },
];

export const AdminTabBar: React.FC = () => {
  const t = useTranslations("admin.nav");
  const pathname = usePathname();
  const { role } = useAdminSession();
  const tabs = TABS.filter((tab) => tab.key !== "staff" || canManageStaff(role));

  return (
    <nav
      aria-label={t("label")}
      className="flex-shrink-0 border-t border-brand-border bg-brand-dark pb-[env(safe-area-inset-bottom,0px)]"
    >
      <ul className="flex">
        {tabs.map(({ key, href, icon: Icon, isActive }) => {
          const active = isActive(pathname);
          return (
            <li key={key} className="flex-1">
              <Link
                href={href}
                replace
                aria-current={active ? "page" : undefined}
                className={cn(
                  "h-16 flex flex-col items-center justify-center gap-1 text-xs font-semibold outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-teal",
                  active ? "text-white" : "text-slate-400",
                )}
              >
                <span
                  className={cn(
                    "h-7 w-14 rounded-full flex items-center justify-center transition-colors",
                    active && "bg-brand-blue",
                  )}
                >
                  <Icon aria-hidden className="w-5 h-5" />
                </span>
                {t(key)}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
