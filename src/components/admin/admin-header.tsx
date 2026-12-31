"use client";

import * as React from "react";
import { BackButton } from "@/components/navigation/back-button";
import { cn } from "@/lib/utils";

export interface AdminHeaderProps {
  title: string;
  subtitle?: React.ReactNode;
  /** Shows a back button; used when there is no earlier page to go back to. */
  backHref?: string;
  action?: React.ReactNode;
}

export const AdminHeader: React.FC<AdminHeaderProps> = ({ title, subtitle, backHref, action }) => (
  <header className="flex-shrink-0 px-5 pt-[max(1rem,env(safe-area-inset-top,0px))] pb-3 flex items-center gap-3">
    {backHref && <BackButton fallbackHref={backHref} variantStyle="solid" />}
    <div className="flex-1 min-w-0">
      <h1
        className={cn(
          "font-extrabold text-white tracking-tight leading-tight",
          // The name of an item can be long; a screen's own title never is.
          backHref ? "text-base line-clamp-2" : "text-2xl truncate",
        )}
      >
        {title}
      </h1>
      {subtitle && <p className="text-xs text-slate-400 mt-0.5 truncate">{subtitle}</p>}
    </div>
    {action && <div className="flex items-center gap-2 flex-shrink-0">{action}</div>}
  </header>
);
