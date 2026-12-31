"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { SecondaryButton } from "@/components/buttons/secondary-button";
import { TextAreaInput } from "@/components/inputs/text-area-input";
import { cn } from "@/lib/utils";
import { ADMIN_FORM_CLASS } from "./admin-screen";

export interface ConfirmActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description: string;
  confirmLabel: string;
  onConfirm: (note: string) => void;
  isPending?: boolean;
  /** Shows a required note field (e.g. "return to draft"). */
  notePlaceholder?: string;
  destructive?: boolean;
}

export const ConfirmActionDialog: React.FC<ConfirmActionDialogProps> = ({
  open,
  onOpenChange,
  title,
  description,
  confirmLabel,
  onConfirm,
  isPending = false,
  notePlaceholder,
  destructive = false,
}) => {
  const t = useTranslations("admin.confirm");
  const [note, setNote] = React.useState("");
  const needsNote = Boolean(notePlaceholder);

  const handleOpenChange = (next: boolean) => {
    if (!next) setNote("");
    onOpenChange(next);
  };

  return (
    <AlertDialog open={open} onOpenChange={handleOpenChange}>
      <AlertDialogContent className={cn("bg-brand-card border border-brand-border text-white rtl:font-cairo max-w-[calc(100vw-2.5rem)] p-5 gap-4", ADMIN_FORM_CLASS)}>
        <AlertDialogHeader className="place-items-start text-start">
          <AlertDialogTitle className="text-base font-bold text-white rtl:font-cairo">{title}</AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-slate-400 leading-relaxed">
            {description}
          </AlertDialogDescription>
        </AlertDialogHeader>

        {needsNote && (
          <TextAreaInput
            value={note}
            onChange={(event) => setNote(event.target.value)}
            placeholder={notePlaceholder}
            aria-label={notePlaceholder}
            autoFocus
          />
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <SecondaryButton type="button" className="px-3" onClick={() => handleOpenChange(false)} disabled={isPending}>
            {t("cancel")}
          </SecondaryButton>
          <PrimaryButton
            type="button"
            variantStyle={destructive ? "solid" : "gradient"}
            className={cn("px-3", destructive && "bg-rose-600 shadow-rose-500/20")}
            isLoading={isPending}
            disabled={needsNote && !note.trim()}
            onClick={() => onConfirm(note.trim())}
          >
            {confirmLabel}
          </PrimaryButton>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};
