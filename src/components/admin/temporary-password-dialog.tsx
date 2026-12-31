"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Copy } from "lucide-react";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { SecondaryButton } from "@/components/buttons/secondary-button";
import { showToast } from "@/components/feedback/app-toaster";
import { StaffDialog } from "@/components/admin/staff-dialog";
import type { StaffWithPassword } from "@/lib/admin/types";

export interface TemporaryPasswordDialogProps {
  member: StaffWithPassword;
  onClose: () => void;
}

/** The only time a temporary password is shown, so it closes with its button and not by accident. */
export const TemporaryPasswordDialog: React.FC<TemporaryPasswordDialogProps> = ({ member, onClose }) => {
  const t = useTranslations("admin.staff.password");

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(member.temporaryPassword);
      showToast(t("copied"));
    } catch {
      showToast(t("copyFailed"), "error");
    }
  };

  return (
    <StaffDialog title={t("title")} description={t("description", { name: member.fullName })}>
      <div className="rounded-lg bg-brand-input border border-brand-border p-3 space-y-1 text-center" dir="ltr">
        <p className="text-xs text-slate-400 truncate">{member.email}</p>
        <p data-testid="temporary-password" className="font-mono text-lg font-bold tracking-wide select-all">
          {member.temporaryPassword}
        </p>
      </div>
      <div className="grid grid-cols-2 gap-2.5">
        <SecondaryButton
          type="button"
          className="px-3"
          leftIcon={<Copy className="w-4 h-4" />}
          onClick={handleCopy}
        >
          {t("copy")}
        </SecondaryButton>
        <PrimaryButton type="button" className="px-3" onClick={onClose}>
          {t("done")}
        </PrimaryButton>
      </div>
    </StaffDialog>
  );
};
