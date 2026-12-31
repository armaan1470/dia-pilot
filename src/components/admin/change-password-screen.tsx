"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { LogOut } from "lucide-react";
import { useRouter } from "@/i18n/routing";
import { IconButton } from "@/components/buttons/icon-button";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { PasswordInput } from "@/components/inputs/password-input";
import { showToast } from "@/components/feedback/app-toaster";
import { PageHeader } from "@/components/navigation/page-header";
import { adminQueryKeys } from "@/hooks/queries/use-admin";
import { useAdminErrorMessage } from "@/hooks/use-admin-error-message";
import { adminApi } from "@/lib/api/admin";
import { MIN_STAFF_PASSWORD_LENGTH } from "@/lib/admin/types";
import { useAuthStore } from "@/lib/auth/auth-store";
import { ADMIN_LOGIN_PATH } from "@/lib/auth/roles";

/** Shown instead of the admin panel until a temporary password has been replaced. */
export const ChangePasswordScreen: React.FC = () => {
  const t = useTranslations("admin");
  const router = useRouter();
  const queryClient = useQueryClient();
  const errorMessage = useAdminErrorMessage();
  const { user, signInAsStaff, signOut } = useAuthStore();
  const [isSaving, setIsSaving] = React.useState(false);

  const schema = React.useMemo(
    () =>
      z
        .object({
          currentPassword: z.string().min(1, { message: t("errors.wrong_password") }),
          newPassword: z.string().min(MIN_STAFF_PASSWORD_LENGTH, {
            message: t("changePassword.tooShort", { count: MIN_STAFF_PASSWORD_LENGTH }),
          }),
          repeatPassword: z.string(),
        })
        .refine((values) => values.newPassword === values.repeatPassword, {
          path: ["repeatPassword"],
          message: t("changePassword.mismatch"),
        }),
    [t]
  );
  type Values = z.infer<typeof schema>;

  const { control, handleSubmit } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: { currentPassword: "", newPassword: "", repeatPassword: "" },
  });

  const onSubmit = async ({ currentPassword, newPassword }: Values) => {
    setIsSaving(true);
    try {
      await adminApi.changeOwnPassword({ currentPassword, newPassword });
    } catch (error) {
      setIsSaving(false);
      showToast(errorMessage(error), "error");
      return;
    }
    // The change ended every session, this one included.
    const { success } = await signInAsStaff(user?.email ?? "", newPassword);
    if (success) {
      showToast(t("changePassword.saved"));
      await queryClient.invalidateQueries({ queryKey: adminQueryKeys.all });
    } else {
      await signOut();
      showToast(t("changePassword.signInAgain"));
      router.replace(ADMIN_LOGIN_PATH);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    queryClient.clear();
    router.replace(ADMIN_LOGIN_PATH);
  };

  const fields = [
    { name: "currentPassword", label: t("changePassword.current"), autoComplete: "current-password" },
    { name: "newPassword", label: t("changePassword.new"), autoComplete: "new-password" },
    { name: "repeatPassword", label: t("changePassword.repeat"), autoComplete: "new-password" },
  ] as const;

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white">
      <PageHeader
        brandTag={t("brandTag")}
        theme="slate"
        title={t("changePassword.title")}
        subtitle={t("changePassword.subtitle")}
        rightAction={
          <IconButton
            icon={<LogOut className="w-4 h-4 rtl:-scale-x-100" />}
            size="md"
            onClick={handleSignOut}
            aria-label={t("signOut")}
            title={t("signOut")}
          />
        }
      />
      <form onSubmit={handleSubmit(onSubmit)} className="px-5 pt-5 space-y-4" noValidate>
        {fields.map(({ name, label, autoComplete }) => (
          <Controller
            key={name}
            control={control}
            name={name}
            render={({ field, fieldState }) => (
              <PasswordInput
                {...field}
                label={label}
                autoComplete={autoComplete}
                error={fieldState.error?.message}
              />
            )}
          />
        ))}
        <PrimaryButton type="submit" isLoading={isSaving}>
          {t("changePassword.save")}
        </PrimaryButton>
      </form>
    </div>
  );
};
