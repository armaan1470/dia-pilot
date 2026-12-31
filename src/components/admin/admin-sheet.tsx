"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { X } from "lucide-react";
import { IconButton } from "@/components/buttons/icon-button";
import {
  Drawer,
  DrawerContent,
  DrawerDescription,
  DrawerTitle,
} from "@/components/ui/drawer";
import { cn } from "@/lib/utils";
import { ADMIN_FORM_CLASS } from "./admin-screen";

export interface AdminSheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  children: React.ReactNode;
  /** Stays visible under the scrolling content. */
  footer?: React.ReactNode;
}

/** Bottom sheet used across the admin panel. Swipe down, tap outside or use X to close. */
export const AdminSheet: React.FC<AdminSheetProps> = ({
  open,
  onClose,
  title,
  description,
  children,
  footer,
}) => {
  const t = useTranslations("admin");
  return (
    <Drawer open={open} onOpenChange={(next) => !next && onClose()} showSwipeHandle>
      <DrawerContent
        className={cn(
          "bg-brand-card border-brand-border text-white rtl:font-cairo [--drawer-bleed-background:var(--color-brand-card)]",
          ADMIN_FORM_CLASS,
        )}
      >
        <div className="flex items-start gap-3 px-5 pt-2 pb-3">
          <div className="flex-1 min-w-0 pt-1">
            <DrawerTitle className="text-base font-bold text-white rtl:font-cairo">{title}</DrawerTitle>
            {description && (
              <DrawerDescription className="text-sm leading-relaxed text-slate-400 mt-0.5 text-pretty">
                {description}
              </DrawerDescription>
            )}
          </div>
          <IconButton
            icon={<X className="w-4.5 h-4.5" />}
            variantStyle="ghost"
            className="-me-2.5"
            onClick={onClose}
            aria-label={t("close")}
          />
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain no-scrollbar px-5 pb-[max(1.25rem,env(safe-area-inset-bottom,0px))]">
          {children}
        </div>
        {footer && (
          <div className="flex-shrink-0 border-t border-brand-border px-5 pt-3 pb-[max(1rem,env(safe-area-inset-bottom,0px))]">
            {footer}
          </div>
        )}
      </DrawerContent>
    </Drawer>
  );
};
