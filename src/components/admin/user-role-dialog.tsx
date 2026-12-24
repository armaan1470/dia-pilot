"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { SecondaryButton } from "@/components/buttons/secondary-button";
import { cn } from "@/lib/utils";
import type { AdminUser } from "@/lib/admin/types";
import type { AppRole } from "@/lib/auth/roles";

type AssignableRole = Exclude<AppRole, "guest">;

const ASSIGNABLE_ROLES: AssignableRole[] = ["patient", "clinical_reviewer", "admin"];

export interface UserRoleDialogProps {
  user: AdminUser;
  onClose: () => void;
  onSave: (role: AssignableRole) => void;
  isPending: boolean;
}

export const UserRoleDialog: React.FC<UserRoleDialogProps> = ({ user, onClose, onSave, isPending }) => {
  const t = useTranslations("admin");
  const [role, setRole] = React.useState<AssignableRole>(
    user.role === "guest" ? "patient" : user.role,
  );

  return (
    <AlertDialog open onOpenChange={(open) => !open && onClose()}>
      <AlertDialogContent className="bg-brand-card border border-brand-border text-white max-w-[calc(100vw-2.5rem)] p-5 gap-4">
        <AlertDialogHeader className="place-items-start text-start">
          <AlertDialogTitle className="text-base font-bold text-white">{t("users.changeRole")}</AlertDialogTitle>
          <AlertDialogDescription className="text-sm text-slate-400">
            {t("users.changeRoleFor", { name: user.fullName })}
          </AlertDialogDescription>
        </AlertDialogHeader>

        <div role="radiogroup" aria-label={t("users.changeRole")} className="space-y-2">
          {ASSIGNABLE_ROLES.map((option) => {
            const isSelected = option === role;
            return (
              <button
                key={option}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => setRole(option)}
                className={cn(
                  "w-full h-12 rounded-lg border px-4 flex items-center justify-between text-sm font-semibold transition-all cursor-pointer active:scale-[0.99]",
                  isSelected
                    ? "bg-brand-teal/10 border-brand-teal/50 text-white"
                    : "bg-brand-input border-brand-border text-slate-300 hover:text-white"
                )}
              >
                {t(`roles.${option}`)}
                {isSelected && <Check className="w-4 h-4 text-brand-teal" />}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <SecondaryButton type="button" className="px-3" onClick={onClose} disabled={isPending}>
            {t("confirm.cancel")}
          </SecondaryButton>
          <PrimaryButton
            type="button"
            className="px-3"
            isLoading={isPending}
            disabled={role === user.role}
            onClick={() => onSave(role)}
          >
            {t("users.saveRole")}
          </PrimaryButton>
        </div>
      </AlertDialogContent>
    </AlertDialog>
  );
};
