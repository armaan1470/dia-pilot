"use client";

import * as React from "react";
import { useFormatter, useTranslations } from "next-intl";
import { AdminScreen } from "@/components/admin/admin-screen";
import { BreakdownBars } from "@/components/admin/breakdown-bars";
import { DailyBarChart } from "@/components/admin/daily-bar-chart";
import { RiskBadge, riskStyles } from "@/components/admin/risk-badge";
import { ErrorState } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { SegmentedControl } from "@/components/inputs/segmented-control";
import { SectionHeader } from "@/components/navigation/section-header";
import { useAnalytics, useHighRiskCases } from "@/hooks/queries/use-admin";
import { useAdminErrorMessage } from "@/hooks/use-admin-error-message";
import {
  INTENTS,
  RISK_LEVELS,
  type AnalyticsSummary,
  type HighRiskCase,
} from "@/lib/admin/safety";

const PERIODS = ["7", "30", "90"] as const;
type Period = (typeof PERIODS)[number];

const LANGUAGES = ["ar", "en", "mixed", "unknown"] as const;

export default function AdminAnalyticsScreen() {
  const t = useTranslations("admin");
  const errorMessage = useAdminErrorMessage();
  const [period, setPeriod] = React.useState<Period>("30");
  const summary = useAnalytics(Number(period));
  const cases = useHighRiskCases(Number(period));
  const error = summary.error ?? cases.error;

  return (
    <AdminScreen header={{ title: t("analytics.title"), showBack: true, fallbackHref: "/admin" }}>
      <SegmentedControl<Period>
        ariaLabel={t("analytics.period")}
        size="sm"
        value={period}
        onChange={setPeriod}
        options={PERIODS.map((value) => ({
          value,
          label: t("analytics.days", { days: Number(value) }),
        }))}
      />
      {error ? (
        <ErrorState
          title={t("list.loadError")}
          message={errorMessage(error)}
          retryLabel={t("list.retry")}
          onRetry={() => {
            summary.refetch();
            cases.refetch();
          }}
        />
      ) : !summary.data || !cases.data ? (
        <LoadingSkeleton type="list" count={5} />
      ) : summary.data.usage.messages === 0 ? (
        <EmptyState
          title={t("analytics.empty")}
          description={t("analytics.emptyHint")}
          showMascot={false}
          className="py-10"
        />
      ) : (
        <>
          <Summary summary={summary.data} />
          <HighRiskList cases={cases.data} />
        </>
      )}
    </AdminScreen>
  );
}

function Summary({ summary }: { summary: AnalyticsSummary }) {
  const t = useTranslations("admin");
  const format = useFormatter();
  const { usage, satisfaction, riskLevels, intents, languages } = summary;
  const highRisk = (riskLevels.high ?? 0) + (riskLevels.emergency ?? 0);

  return (
    <>
      <dl className="grid grid-cols-2 gap-2.5">
        <StatTile
          label={t("analytics.messages")}
          value={format.number(usage.messages)}
          hint={t("analytics.conversations", { count: usage.conversations })}
        />
        <StatTile label={t("analytics.users")} value={format.number(usage.users)} />
        <StatTile
          label={t("analytics.highRisk")}
          value={format.number(highRisk)}
          hint={t("analytics.highRiskHint")}
        />
        <StatTile
          label={t("analytics.satisfaction")}
          value={
            satisfaction.score === null
              ? "–"
              : format.number(satisfaction.score, { style: "percent", maximumFractionDigits: 0 })
          }
          hint={t("analytics.ratings", { count: satisfaction.up + satisfaction.down })}
        />
      </dl>

      <section className="rounded-lg bg-brand-card border border-brand-border p-4 space-y-2">
        <h2 className="text-sm font-bold text-white">{t("analytics.daily")}</h2>
        <DailyBarChart key={summary.days} daily={summary.daily} />
      </section>

      <BreakdownBars
        title={t("analytics.byRisk")}
        items={[
          ...RISK_LEVELS.map((level) => ({
            key: level,
            label: t(`safety.risk.${level}`),
            count: riskLevels[level] ?? 0,
            barClass: riskStyles[level].bar,
          })),
          ...unclassified(riskLevels, t("safety.risk.unclassified")),
        ]}
      />
      <BreakdownBars
        title={t("analytics.byIntent")}
        items={[
          ...INTENTS.filter((intent) => intents[intent])
            .map((intent) => ({
              key: intent,
              label: t(`safety.intent.${intent}`),
              count: intents[intent],
            }))
            .sort((a, b) => b.count - a.count),
          ...unclassified(intents, t("safety.intent.unclassified")),
        ]}
      />
      <BreakdownBars
        title={t("analytics.byLanguage")}
        items={LANGUAGES.filter((language) => languages[language]).map((language) => ({
          key: language,
          label: t(`analytics.language.${language}`),
          count: languages[language],
        }))}
      />
    </>
  );
}

/** Messages the AI could not classify; hidden when there are none. */
function unclassified(counts: Record<string, number>, label: string) {
  return counts.unclassified
    ? [{ key: "unclassified", label, count: counts.unclassified, barClass: "bg-slate-500" }]
    : [];
}

function StatTile({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="rounded-lg bg-brand-card border border-brand-border p-3.5 min-w-0">
      <dt className="text-xs font-semibold text-slate-400">{label}</dt>
      <dd className="mt-1">
        <span className="block text-2xl font-extrabold text-white leading-tight">{value}</span>
        {hint && <span className="block text-[11px] text-slate-400 mt-0.5">{hint}</span>}
      </dd>
    </div>
  );
}

function HighRiskList({ cases }: { cases: HighRiskCase[] }) {
  const t = useTranslations("admin");
  const format = useFormatter();

  return (
    <section>
      <SectionHeader title={t("analytics.cases")} />
      <p className="text-xs text-slate-400 px-1 pb-2.5">{t("analytics.casesNote")}</p>
      {cases.length === 0 ? (
        <p className="rounded-lg bg-brand-card border border-brand-border p-4 text-xs text-slate-400 text-center">
          {t("analytics.casesEmpty")}
        </p>
      ) : (
        <ul className="space-y-2.5">
          {cases.map((item) => (
            <li
              key={item.messageId}
              className="rounded-lg bg-brand-card border border-brand-border p-3.5 space-y-1.5"
            >
              <div className="flex items-center justify-between gap-2">
                <RiskBadge level={item.riskLevel} />
                <span className="text-[11px] text-slate-400">
                  {format.dateTime(new Date(item.createdAt), { dateStyle: "medium", timeStyle: "short" })}
                </span>
              </div>
              <p className="text-sm font-bold text-white">
                {t(`safety.intent.${item.intent ?? "unclassified"}`)}
              </p>
              <p className="text-xs text-slate-400">
                {item.safetyRule ? <bdi>{item.safetyRule}</bdi> : t("analytics.noRule")}
              </p>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
