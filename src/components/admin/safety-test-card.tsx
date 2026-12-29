"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { TextAreaInput } from "@/components/inputs/text-area-input";
import { showToast } from "@/components/feedback/app-toaster";
import { useTestSafetyMessage } from "@/hooks/queries/use-admin";
import { useAdminErrorMessage } from "@/hooks/use-admin-error-message";
import type { SafetyTestResult } from "@/lib/admin/safety";
import { RiskBadge } from "./risk-badge";

/** Lets staff see which rule a message would trigger before patients meet it. */
export const SafetyTestCard: React.FC = () => {
  const t = useTranslations("admin.safety.test");
  const errorMessage = useAdminErrorMessage();
  const [message, setMessage] = React.useState("");
  const [includeDrafts, setIncludeDrafts] = React.useState(false);
  const test = useTestSafetyMessage();

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    if (!message.trim()) return;
    test.mutate(
      { message: message.trim(), includeDrafts },
      { onError: (error) => showToast(errorMessage(error), "error") },
    );
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-lg bg-brand-card border border-brand-border p-4 space-y-3"
    >
      <div className="space-y-0.5">
        <h2 className="text-sm font-bold text-white">{t("title")}</h2>
        <p className="text-xs text-slate-400">{t("description")}</p>
      </div>
      <TextAreaInput
        aria-label={t("placeholder")}
        placeholder={t("placeholder")}
        dir="auto"
        rows={2}
        maxLength={4000}
        className="min-h-16"
        value={message}
        onChange={(event) => {
          setMessage(event.target.value);
          test.reset();
        }}
      />
      <label className="flex items-center gap-2.5 text-xs text-slate-300 cursor-pointer">
        <input
          type="checkbox"
          checked={includeDrafts}
          onChange={(event) => {
            setIncludeDrafts(event.target.checked);
            test.reset();
          }}
          className="size-4 accent-brand-teal"
        />
        {t("includeDrafts")}
      </label>
      <PrimaryButton type="submit" isLoading={test.isPending} disabled={!message.trim()}>
        {t("run")}
      </PrimaryButton>
      <div aria-live="polite">{test.data && <TestResult result={test.data} />}</div>
    </form>
  );
};

function TestResult({ result }: { result: SafetyTestResult }) {
  const t = useTranslations("admin.safety");
  const isRtl = useLocale() === "ar";
  const { rule, riskLevel, intent } = result;

  return (
    <dl className="border-t border-brand-border pt-3 space-y-2.5 text-xs">
      {result.classifiedBy === "unavailable" && (
        <p className="text-amber-200">{t("test.unavailable")}</p>
      )}
      <ResultRow label={t("test.risk")}>
        {riskLevel ? <RiskBadge level={riskLevel} /> : t("risk.unclassified")}
      </ResultRow>
      <ResultRow label={t("test.intent")}>{t(`intent.${intent ?? "unclassified"}`)}</ResultRow>
      <ResultRow label={t("test.rule")}>
        {rule
          ? `${isRtl ? rule.nameAr : rule.nameEn} (${
              rule.version ? t("test.version", { version: rule.version }) : t("test.builtIn")
            })`
          : t("test.noRule")}
      </ResultRow>
      {rule && (
        <ResultRow label={t("test.reply")}>
          {isRtl ? rule.responseAr : rule.responseEn}
          <span className="block mt-1 text-slate-400">{t(`action.${rule.action}`)}</span>
        </ResultRow>
      )}
    </dl>
  );
}

function ResultRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-start gap-3">
      <dt className="w-20 flex-shrink-0 text-slate-400">{label}</dt>
      <dd className="flex-1 min-w-0 text-white leading-relaxed">{children}</dd>
    </div>
  );
}
