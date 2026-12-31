"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { KeyRound, UserMinus } from "lucide-react";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { SecondaryButton } from "@/components/buttons/secondary-button";
import { StaffDialog } from "@/components/admin/staff-dialog";
import { StaffRolePicker } from "@/components/admin/staff-role-picker";
import type { StaffMember } from "@/lib/admin/types";
import type { StaffRole } from "@/lib/auth/roles";

export interface ManageStaffDialogProps {
  member: StaffMember;
  onClose: () => void;
  onSaveRole: (role: StaffRole) => void;
  onRestore: (role: StaffRole) => void;
  onResetPassword: () => void;
  onRemove: () => void;
  isPending: boolean;
}

/** Changes someone's role, password or access. For removed staff it only offers to restore them. */
export const ManageStaffDialog: React.FC<ManageStaffDialogProps> = ({
  member,
  onClose,
  onSaveRole,
  onRestore,
  onResetPassword,
  onRemove,
  isPending,
}) => {
  const t = useTranslations("admin");
  const [role, setRole] = React.useState<StaffRole>(member.role);
  const name = member.fullName;

  return (
    <StaffDialog
      title={name}
      description={t(member.isActive ? "staff.manageDescription" : "staff.restoreDescription", { name })}
      onClose={onClose}
    >
      <StaffRolePicker value={role} onChange={setRole} disabled={isPending} />

      <div className="grid grid-cols-2 gap-2.5">
        <SecondaryButton type="button" className="px-3" onClick={onClose} disabled={isPending}>
          {t("confirm.cancel")}
        </SecondaryButton>
        {member.isActive ? (
          <PrimaryButton
            type="button"
            className="px-3"
            isLoading={isPending}
            disabled={role === member.role}
            onClick={() => onSaveRole(role)}
          >
            {t("staff.saveRole")}
          </PrimaryButton>
        ) : (
          <PrimaryButton
            type="button"
            className="px-3"
            isLoading={isPending}
            onClick={() => onRestore(role)}
          >
            {t("staff.restore")}
          </PrimaryButton>
        )}
      </div>

      {member.isActive && (
        <div className="grid grid-cols-2 gap-2.5 border-t border-brand-border pt-4">
          <SecondaryButton
            type="button"
            className="px-2 text-xs sm:text-xs"
            leftIcon={<KeyRound className="w-4 h-4" />}
            onClick={onResetPassword}
            disabled={isPending}
          >
            {t("staff.resetPassword")}
          </SecondaryButton>
          <SecondaryButton
            type="button"
            className="px-2 text-xs sm:text-xs text-rose-300"
            leftIcon={<UserMinus className="w-4 h-4" />}
            onClick={onRemove}
            disabled={isPending}
          >
            {t("staff.remove")}
          </SecondaryButton>
        </div>
      )}
    </StaffDialog>
  );
};
