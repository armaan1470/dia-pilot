"use client";

import * as React from "react";
import { Plus } from "lucide-react";
import { Link } from "@/i18n/routing";
import { AdminHeader, type AdminHeaderProps } from "./admin-header";
import { AdminTabBar } from "./admin-tab-bar";
import { cn } from "@/lib/utils";

export interface AdminScreenProps {
  header: AdminHeaderProps;
  /** Stays in place under the header while the content scrolls. */
  toolbar?: React.ReactNode;
  children: React.ReactNode;
  /** The screen's main "add" button, kept within reach of the thumb. */
  floatingAction?: React.ReactNode;
  /** Shown instead of the tab bar on screens that are about one item. Null shows neither. */
  actionBar?: React.ReactNode;
  className?: string;
}

/** The shared inputs put labels in capitals; the admin panel writes everything in sentence case. */
export const ADMIN_FORM_CLASS =
  "[&_label]:normal-case [&_label]:tracking-normal [&_textarea]:resize-none";

/**
 * Shared layout for every admin screen: only the middle scrolls, the bars stay put. The Arabic
 * font is set here because the app's default font list picks a system font for Arabic text.
 */
export const AdminScreen: React.FC<AdminScreenProps> = ({
  header,
  toolbar,
  children,
  floatingAction,
  actionBar,
  className,
}) => (
  <div className={cn("flex flex-col h-[100dvh] bg-brand-dark text-white select-none rtl:font-cairo", ADMIN_FORM_CLASS)}>
    <AdminHeader {...header} />
    {toolbar && <div className="flex-shrink-0 px-5 pb-3">{toolbar}</div>}
    <div className="relative flex-1 min-h-0 border-t border-brand-border">
      <div
        className={cn(
          "h-full overflow-y-auto overscroll-contain no-scrollbar px-5 pt-4 space-y-4",
          floatingAction ? "pb-24" : "pb-6",
          className,
        )}
      >
        {children}
      </div>
      {floatingAction && <div className="absolute bottom-4 end-5 z-30">{floatingAction}</div>}
    </div>
    {actionBar === undefined ? <AdminTabBar /> : actionBar}
  </div>
);

const FLOATING_CLASS =
  "h-13 px-5 rounded-full bg-gradient-to-br from-brand-teal via-brand-blue to-brand-dark-blue hover:brightness-110 text-white text-sm font-bold flex items-center gap-2 shadow-lg shadow-black/40 active:scale-[0.98] transition cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-white";

/** The "add" button of a list: a link to a new page, or a button that opens a dialog. */
export const FloatingAction: React.FC<
  { label: string } & ({ href: string } | { onClick: () => void })
> = ({ label, ...target }) => {
  const content = (
    <>
      <Plus aria-hidden className="w-5 h-5" />
      {label}
    </>
  );
  return "href" in target ? (
    <Link href={target.href} className={FLOATING_CLASS}>
      {content}
    </Link>
  ) : (
    <button type="button" onClick={target.onClick} className={FLOATING_CLASS}>
      {content}
    </button>
  );
};

/** Bottom container for the actions on one item. */
export const AdminActionBar: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="flex-shrink-0 border-t border-brand-border bg-brand-dark px-5 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom,0px))] space-y-2">
    {children}
  </div>
);
