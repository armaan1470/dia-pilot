"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useForm, Controller } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { CheckCircle2 } from "lucide-react";
import { useRouter } from "@/i18n/routing";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { FormError } from "@/components/feedback/form-error";
import { EmailInput } from "@/components/inputs/email-input";
import { OtpInput } from "@/components/inputs/otp-input";
import { PasswordInput } from "@/components/inputs/password-input";
import { BackButton } from "@/components/navigation/back-button";
import { FieldGroup } from "@/components/ui/field";
import { useCountdown } from "@/hooks/use-countdown";
import { useAuthStore } from "@/lib/auth/auth-store";
import {
  createPasswordReset,
  RESET_CODE_LENGTH,
  RESET_RESEND_SECONDS,
  type PasswordResetError,
} from "@/lib/auth/password-reset";

const STEPS = ["email", "code", "password"] as const;
type Step = (typeof STEPS)[number] | "done";

export default function ForgotPasswordScreen() {
  const router = useRouter();
  const t = useTranslations("auth");
  const signInWithEmail = useAuthStore((state) => state.signInWithEmail);

  const [reset] = React.useState(createPasswordReset);
  const [step, setStep] = React.useState<Step>("email");
  const [sentTo, setSentTo] = React.useState("");
  const [isSignedIn, setIsSignedIn] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const [isResending, setIsResending] = React.useState(false);
  const [error, setError] = React.useState<PasswordResetError | null>(null);
  const resend = useCountdown();

  const emailSchema = React.useMemo(
    () =>
      z.object({
        email: z
          .string()
          .trim()
          .min(1, { message: t("validation.emailRequired") })
          .email({ message: t("validation.emailInvalid") }),
      }),
    [t]
  );

  const codeSchema = React.useMemo(
    () =>
      z.object({
        code: z.string().length(RESET_CODE_LENGTH, {
          message: t("validation.codeLength", { count: RESET_CODE_LENGTH }),
        }),
      }),
    [t]
  );

  const passwordSchema = React.useMemo(
    () =>
      z
        .object({
          password: z.string().min(6, { message: t("validation.passwordMin") }),
          confirmPassword: z
            .string()
            .min(1, { message: t("validation.confirmPasswordRequired") }),
        })
        .refine((data) => data.password === data.confirmPassword, {
          message: t("validation.passwordMismatch"),
          path: ["confirmPassword"],
        }),
    [t]
  );

  const emailForm = useForm<z.infer<typeof emailSchema>>({
    resolver: zodResolver(emailSchema),
    defaultValues: { email: "" },
  });
  const codeForm = useForm<z.infer<typeof codeSchema>>({
    resolver: zodResolver(codeSchema),
    // Don't flag the code as too short while it is being typed.
    reValidateMode: "onSubmit",
    defaultValues: { code: "" },
  });
  const passwordForm = useForm<z.infer<typeof passwordSchema>>({
    resolver: zodResolver(passwordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const goTo = (next: Step) => {
    setError(null);
    setStep(next);
  };

  const onEmailSubmit = async ({ email }: z.infer<typeof emailSchema>) => {
    // Went back and kept the same email: the code already sent still works.
    if (email === sentTo && resend.secondsLeft > 0) {
      goTo("code");
      return;
    }

    setIsLoading(true);
    setError(null);
    const failure = await reset.requestCode(email);
    setIsLoading(false);
    if (failure) {
      setError(failure);
      return;
    }

    setSentTo(email);
    resend.start(RESET_RESEND_SECONDS);
    codeForm.reset();
    goTo("code");
  };

  const handleResend = async () => {
    setIsResending(true);
    setError(null);
    const failure = await reset.requestCode(sentTo);
    setIsResending(false);
    if (failure) {
      setError(failure);
      return;
    }
    resend.start(RESET_RESEND_SECONDS);
    codeForm.reset();
  };

  const onCodeSubmit = async ({ code }: z.infer<typeof codeSchema>) => {
    setIsLoading(true);
    setError(null);
    const failure = await reset.verifyCode(sentTo, code);
    setIsLoading(false);
    if (failure) {
      setError(failure);
      // A full field ignores typing, so empty it for the next try.
      if (failure === "codeInvalid") {
        codeForm.setValue("code", "");
        codeForm.setFocus("code");
      }
      return;
    }
    goTo("password");
  };

  const onPasswordSubmit = async ({ password }: z.infer<typeof passwordSchema>) => {
    setIsLoading(true);
    setError(null);
    const failure = await reset.setPassword(password);
    if (failure) {
      setIsLoading(false);
      setError(failure);
      return;
    }

    const signIn = await signInWithEmail(sentTo, password);
    setIsLoading(false);
    setIsSignedIn(signIn.success);
    goTo("done");
  };

  const handleBack = () => {
    // The code is used up once accepted, so going back from the password step starts again.
    if (step === "password") setSentTo("");
    goTo("email");
  };

  const stepNumber = step === "done" ? STEPS.length : STEPS.indexOf(step) + 1;
  const formError = error && <FormError>{t(`reset.errors.${error}`)}</FormError>;

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white relative overflow-y-auto no-scrollbar select-none px-5 pt-[max(1.25rem,env(safe-area-inset-top,0px))] pb-[max(1.5rem,env(safe-area-inset-bottom,0px))] justify-start gap-6">
      {/* Top Header Row */}
      <div className="w-full flex items-center justify-between z-20 mb-3 flex-shrink-0">
        <div className="flex items-center gap-3">
          {step !== "done" && (
            <BackButton
              onClick={step === "email" ? undefined : handleBack}
              fallbackHref="/login"
            />
          )}
          <div>
            <h1 className="text-xl font-black text-white leading-tight">{t("reset.title")}</h1>
            {step !== "done" && (
              <span className="text-xs text-slate-400 font-medium">
                {t("reset.step", { step: stepNumber, total: STEPS.length })}
              </span>
            )}
          </div>
        </div>

        {/* Step Progress Bar */}
        <div className="w-20 h-1.5 rounded-full bg-slate-800 overflow-hidden" aria-hidden="true">
          <div
            className="h-full bg-gradient-to-r from-brand-teal to-brand-blue transition-all duration-300 rounded-full shadow-sm shadow-brand-teal/50"
            style={{ width: `${(stepNumber / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Main Card Container */}
      <div className="w-full max-w-sm mx-auto rounded-xl bg-brand-card border border-brand-border p-5 sm:p-6 shadow-2xl flex flex-col gap-4 z-10">
        {step === "email" && (
          <>
            <StepHeading title={t("reset.emailTitle")}>{t("reset.emailSubtitle")}</StepHeading>
            {formError}
            <form
              onSubmit={emailForm.handleSubmit(onEmailSubmit)}
              className="flex flex-col gap-4"
              noValidate
            >
              <Controller
                control={emailForm.control}
                name="email"
                render={({ field, fieldState }) => (
                  <EmailInput
                    {...field}
                    label={t("email")}
                    placeholder={t("emailPlaceholder")}
                    error={fieldState.error?.message}
                  />
                )}
              />
              <PrimaryButton type="submit" isLoading={isLoading} fullWidth>
                {t("reset.sendCode")}
              </PrimaryButton>
            </form>
          </>
        )}

        {step === "code" && (
          <>
            <StepHeading title={t("reset.codeTitle")}>
              {t.rich("reset.codeSubtitle", {
                count: RESET_CODE_LENGTH,
                email: () => (
                  <bdi dir="ltr" className="font-semibold text-white break-all">
                    {sentTo}
                  </bdi>
                ),
              })}
            </StepHeading>
            {formError}
            <form onSubmit={codeForm.handleSubmit(onCodeSubmit)} className="flex flex-col gap-4">
              <Controller
                control={codeForm.control}
                name="code"
                render={({ field, fieldState }) => (
                  <OtpInput
                    {...field}
                    onChange={(code) => {
                      codeForm.clearErrors("code");
                      field.onChange(code);
                    }}
                    length={RESET_CODE_LENGTH}
                    label={t("reset.code")}
                    error={fieldState.error?.message}
                    autoFocus
                  />
                )}
              />
              <PrimaryButton type="submit" isLoading={isLoading} fullWidth>
                {t("verifyOtp")}
              </PrimaryButton>
            </form>
            <button
              type="button"
              onClick={handleResend}
              disabled={resend.secondsLeft > 0 || isResending || isLoading}
              className="self-center text-xs font-semibold text-brand-teal hover:text-brand-cyan transition-colors cursor-pointer disabled:text-slate-400 disabled:cursor-default"
            >
              {resend.secondsLeft > 0
                ? t("resendIn", { seconds: resend.secondsLeft })
                : t("resendCode")}
            </button>
          </>
        )}

        {step === "password" && (
          <>
            <StepHeading title={t("reset.passwordTitle")}>
              {t("reset.passwordSubtitle")}
            </StepHeading>
            {formError}
            <form
              onSubmit={passwordForm.handleSubmit(onPasswordSubmit)}
              className="flex flex-col gap-4"
            >
              <FieldGroup className="gap-3.5">
                <Controller
                  control={passwordForm.control}
                  name="password"
                  render={({ field, fieldState }) => (
                    <PasswordInput
                      {...field}
                      label={t("reset.newPassword")}
                      placeholder={t("passwordMin")}
                      autoComplete="new-password"
                      error={fieldState.error?.message}
                    />
                  )}
                />
                <Controller
                  control={passwordForm.control}
                  name="confirmPassword"
                  render={({ field, fieldState }) => (
                    <PasswordInput
                      {...field}
                      label={t("confirmPassword")}
                      placeholder={t("confirmPasswordPlaceholder")}
                      autoComplete="new-password"
                      error={fieldState.error?.message}
                    />
                  )}
                />
              </FieldGroup>
              <PrimaryButton type="submit" isLoading={isLoading} fullWidth>
                {t("reset.savePassword")}
              </PrimaryButton>
            </form>
          </>
        )}

        {step === "done" && (
          <div role="status" className="flex flex-col items-center text-center gap-4">
            <CheckCircle2 className="w-12 h-12 text-emerald-400" aria-hidden="true" />
            <StepHeading title={t("reset.doneTitle")}>
              {isSignedIn ? t("reset.doneSignedIn") : t("reset.doneSignIn")}
            </StepHeading>
            <PrimaryButton
              type="button"
              onClick={() => router.replace(isSignedIn ? "/chat" : "/login")}
              fullWidth
            >
              {isSignedIn ? t("reset.continue") : t("signIn")}
            </PrimaryButton>
          </div>
        )}
      </div>
    </div>
  );
}

function StepHeading({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-1">
      <h2 className="text-lg font-bold text-white tracking-tight">{title}</h2>
      <p className="text-xs text-slate-400 leading-relaxed">{children}</p>
    </div>
  );
}
