"use client";

import * as React from "react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { cn } from "@/lib/utils";
import { ADMIN_FORM_CLASS } from "./admin-screen";

export interface StaffDialogProps {
  title: string;
  description: string;
  /** Left out when the dialog must be closed with one of its own buttons. */
  onClose?: () => void;
  children: React.ReactNode;
}

/** Shared frame for the dialogs on the Staff page. */
export const StaffDialog: React.FC<StaffDialogProps> = ({ title, description, onClose, children }) => (
  <AlertDialog open onOpenChange={(open) => !open && onClose?.()}>
    <AlertDialogContent className={cn("bg-brand-card border border-brand-border text-white rtl:font-cairo max-w-[calc(100vw-2.5rem)] max-h-[calc(100dvh-2rem)] overflow-y-auto p-5 gap-4", ADMIN_FORM_CLASS)}>
      <AlertDialogHeader className="place-items-start text-start">
        <AlertDialogTitle className="text-base font-bold text-white rtl:font-cairo">{title}</AlertDialogTitle>
        <AlertDialogDescription className="text-sm text-slate-400 leading-relaxed">
          {description}
        </AlertDialogDescription>
      </AlertDialogHeader>
      {children}
    </AlertDialogContent>
  </AlertDialog>
);
