"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { SecondaryButton } from "@/components/buttons/secondary-button";
import { TextInput } from "@/components/inputs/text-input";
import { StaffDialog } from "@/components/admin/staff-dialog";
import { StaffRolePicker } from "@/components/admin/staff-role-picker";
import { STAFF_ROLES } from "@/lib/auth/roles";
import type { AddStaffInput } from "@/lib/admin/types";

export interface AddStaffDialogProps {
  onClose: () => void;
  onAdd: (input: AddStaffInput) => void;
  isPending: boolean;
}

export const AddStaffDialog: React.FC<AddStaffDialogProps> = ({ onClose, onAdd, isPending }) => {
  const t = useTranslations("admin");
  const tAuth = useTranslations("auth.validation");

  const schema = React.useMemo(
    () =>
      z.object({
        fullName: z.string().trim().min(1, { message: t("staff.nameRequired") }).max(120),
        email: z
          .string()
          .trim()
          .min(1, { message: tAuth("emailRequired") })
          .email({ message: tAuth("emailInvalid") }),
        role: z.enum(STAFF_ROLES),
      }),
    [t, tAuth]
  );

  const { control, handleSubmit } = useForm<AddStaffInput>({
    resolver: zodResolver(schema),
    defaultValues: { fullName: "", email: "", role: "clinical_reviewer" },
  });

  return (
    <StaffDialog title={t("staff.add")} description={t("staff.addDescription")} onClose={onClose}>
      <form onSubmit={handleSubmit(onAdd)} className="space-y-4" noValidate>
        <Controller
          control={control}
          name="fullName"
          render={({ field, fieldState }) => (
            <TextInput
              {...field}
              label={t("staff.fullName")}
              autoComplete="off"
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="email"
          render={({ field, fieldState }) => (
            <TextInput
              {...field}
              type="email"
              dir="ltr"
              label={t("staff.email")}
              autoComplete="off"
              error={fieldState.error?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="role"
          render={({ field }) => (
            <StaffRolePicker value={field.value} onChange={field.onChange} disabled={isPending} />
          )}
        />
        <div className="grid grid-cols-2 gap-2.5">
          <SecondaryButton type="button" className="px-3" onClick={onClose} disabled={isPending}>
            {t("confirm.cancel")}
          </SecondaryButton>
          <PrimaryButton type="submit" className="px-3" isLoading={isPending}>
            {t("staff.add")}
          </PrimaryButton>
        </div>
      </form>
    </StaffDialog>
  );
};
