"use client";

import * as React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { AlertCircle, User } from "lucide-react";
import { useRouter } from "@/i18n/routing";
import { AdminLanguageButton } from "@/components/admin/admin-language-button";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { TextInput } from "@/components/inputs/text-input";
import { PasswordInput } from "@/components/inputs/password-input";
import { FieldGroup } from "@/components/ui/field";
import { useAuthStore } from "@/lib/auth/auth-store";

export default function AdminLoginScreen() {
  const router = useRouter();
  const t = useTranslations("auth");
  const tAdmin = useTranslations("admin");
  const tCommon = useTranslations("common");
  const signInAsStaff = useAuthStore((state) => state.signInAsStaff);

  const [isLoading, setIsLoading] = React.useState(false);
  const [authError, setAuthError] = React.useState<string | null>(null);

  const loginSchema = React.useMemo(
    () =>
      z.object({
        email: z
          .string()
          .min(1, { message: t("validation.emailRequired") })
          .email({ message: t("validation.emailInvalid") }),
        password: z.string().min(1, { message: t("validation.passwordRequired") }),
      }),
    [t]
  );

  type LoginFormValues = z.infer<typeof loginSchema>;

  const { control, handleSubmit } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "" },
  });

  const onSubmit = async (values: LoginFormValues) => {
    setIsLoading(true);
    setAuthError(null);
    const res = await signInAsStaff(values.email, values.password);
    setIsLoading(false);

    if (res.success) {
      router.replace("/admin");
    } else if (res.notStaff) {
      setAuthError(tAdmin("login.notStaff"));
    } else {
      setAuthError(
        res.error?.includes("Invalid login credentials")
          ? t("errors.invalidCredentials")
          : res.error?.includes("banned")
            ? tAdmin("errors.staff_access_removed")
            : res.error || t("errors.signInFailed")
      );
    }
  };

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white overflow-y-auto no-scrollbar px-5 pt-[max(1.25rem,env(safe-area-inset-top,0px))] pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] gap-4">
      <div className="flex justify-end">
        <AdminLanguageButton />
      </div>
      <div className="flex flex-col items-center text-center mb-2 flex-shrink-0">
        <Image
          src="/mascots/login-avatar.png"
          alt=""
          width={125}
          height={125}
          className="object-contain drop-shadow-md my-2"
          priority
        />
        <p className="text-2xl font-black tracking-tight">{tCommon("appName")}</p>
        <p className="text-xs text-slate-400 mt-0.5">{tAdmin("title")}</p>
      </div>

      <div className="w-full max-w-sm mx-auto rounded-xl bg-brand-card border border-brand-border p-5 sm:p-6 shadow-2xl flex flex-col gap-4">
        <div className="space-y-0.5">
          <h1 className="text-lg sm:text-xl font-bold tracking-tight">{tAdmin("login.title")}</h1>
          <p className="text-xs text-slate-400 leading-relaxed">{tAdmin("login.subtitle")}</p>
        </div>

        {authError && (
          <div
            role="alert"
            className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2 leading-relaxed"
          >
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col gap-4">
          <FieldGroup className="gap-3.5">
            <Controller
              control={control}
              name="email"
              render={({ field, fieldState }) => (
                <TextInput
                  {...field}
                  label={t("email")}
                  placeholder={t("emailPlaceholder")}
                  leftIcon={<User className="w-4 h-4 text-slate-400" />}
                  autoComplete="username"
                  error={fieldState.error?.message}
                />
              )}
            />
            <Controller
              control={control}
              name="password"
              render={({ field, fieldState }) => (
                <PasswordInput
                  {...field}
                  label={t("password")}
                  placeholder={t("passwordPlaceholder")}
                  error={fieldState.error?.message}
                />
              )}
            />
          </FieldGroup>
          <PrimaryButton type="submit" isLoading={isLoading} fullWidth>
            {t("signIn")}
          </PrimaryButton>
        </form>
      </div>
    </div>
  );
}
