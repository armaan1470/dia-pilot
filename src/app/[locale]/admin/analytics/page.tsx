"use client";

import * as React from "react";
import { useFormatter, useTranslations } from "next-intl";
import { AccountButton } from "@/components/admin/account-button";
import { AdminScreen } from "@/components/admin/admin-screen";
import { BreakdownBars, type BreakdownItem } from "@/components/admin/breakdown-bars";
import { DailyBarChart } from "@/components/admin/daily-bar-chart";
import { FilterChips } from "@/components/admin/filter-chips";
import { PagedList } from "@/components/admin/list-panel";
import { RiskBadge, riskStyles } from "@/components/admin/risk-badge";
import { ErrorState } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { SegmentedControl } from "@/components/inputs/segmented-control";
import { useAnalytics, useHighRiskCases } from "@/hooks/queries/use-admin";
import { useAdminErrorMessage } from "@/hooks/use-admin-error-message";
import { useRelativeDate } from "@/hooks/use-relative-date";
import { paginate } from "@/lib/admin/list-tools";
import {
  INTENTS,
  RISK_LEVELS,
  type AnalyticsSummary,
  type HighRiskCase,
} from "@/lib/admin/safety";

const PERIODS = ["7", "30", "90"] as const;
type Period = (typeof PERIODS)[number];

const LANGUAGES = ["ar", "en", "mixed", "unknown"] as const;

const BREAKDOWNS = ["byRisk", "byIntent", "byLanguage"] as const;
type Breakdown = (typeof BREAKDOWNS)[number];

export default function AdminAnalyticsScreen() {
  const t = useTranslations("admin");
  const errorMessage = useAdminErrorMessage();
  const [period, setPeriod] = React.useState<Period>("30");
  const summary = useAnalytics(Number(period));
  const cases = useHighRiskCases(Number(period));
  const error = summary.error ?? cases.error;

  return (
    <AdminScreen
      header={{ title: t("analytics.title"), action: <AccountButton /> }}
      toolbar={
        <SegmentedControl<Period>
          ariaLabel={t("analytics.period")}
          value={period}
          onChange={setPeriod}
          options={PERIODS.map((value) => ({
            value,
            label: t("analytics.days", { days: Number(value) }),
          }))}
        />
      }
      className="space-y-7"
    >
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
          <HighRiskList key={period} cases={cases.data} />
        </>
      )}
    </AdminScreen>
  );
}

function Summary({ summary }: { summary: AnalyticsSummary }) {
  const t = useTranslations("admin");
  const format = useFormatter();
  const { usage, satisfaction, riskLevels } = summary;
  const highRisk = (riskLevels.high ?? 0) + (riskLevels.emergency ?? 0);

  return (
    <>
      <section className="rounded-lg bg-brand-card border border-brand-border">
        <dl className="grid grid-cols-2 gap-px bg-brand-border rounded-t-lg overflow-hidden border-b border-brand-border">
          <Stat
            label={t("analytics.messages")}
            value={format.number(usage.messages)}
            hint={t("analytics.conversations", { count: usage.conversations })}
          />
          <Stat
            label={t("analytics.highRisk")}
            value={format.number(highRisk)}
            hint={t("analytics.highRiskHint")}
          />
          <Stat label={t("analytics.users")} value={format.number(usage.users)} />
          <Stat
            label={t("analytics.satisfaction")}
            value={
              satisfaction.score === null
                ? "–"
                : format.number(satisfaction.score, { style: "percent", maximumFractionDigits: 0 })
            }
            hint={t("analytics.ratings", { count: satisfaction.up + satisfaction.down })}
          />
        </dl>
        <div className="p-4 space-y-2">
          <h2 className="text-sm font-bold text-white">{t("analytics.daily")}</h2>
          <DailyBarChart key={summary.days} daily={summary.daily} />
        </div>
      </section>

      <Breakdowns summary={summary} />
    </>
  );
}

/** One breakdown at a time, so the screen stays short. */
function Breakdowns({ summary }: { summary: AnalyticsSummary }) {
  const t = useTranslations("admin");
  const [breakdown, setBreakdown] = React.useState<Breakdown>("byRisk");
  const { riskLevels, intents, languages } = summary;

  const items: Record<Breakdown, BreakdownItem[]> = {
    byRisk: [
      ...RISK_LEVELS.map((level) => ({
        key: level,
        label: t(`safety.risk.${level}`),
        count: riskLevels[level] ?? 0,
        barClass: riskStyles[level].bar,
      })),
      ...unclassified(riskLevels, t("safety.risk.unclassified")),
    ],
    byIntent: [
      ...INTENTS.filter((intent) => intents[intent])
        .map((intent) => ({
          key: intent,
          label: t(`safety.intent.${intent}`),
          count: intents[intent],
        }))
        .sort((a, b) => b.count - a.count),
      ...unclassified(intents, t("safety.intent.unclassified")),
    ],
    byLanguage: LANGUAGES.filter((language) => languages[language]).map((language) => ({
      key: language,
      label: t(`analytics.language.${language}`),
      count: languages[language],
    })),
  };

  return (
    <section className="space-y-3">
      <h2 className="text-base font-bold text-white">{t("analytics.breakdown")}</h2>
      <SegmentedControl<Breakdown>
        ariaLabel={t("analytics.breakdown")}
        value={breakdown}
        onChange={setBreakdown}
        options={BREAKDOWNS.map((value) => ({ value, label: t(`analytics.${value}`) }))}
      />
      <div className="rounded-lg bg-brand-card border border-brand-border p-4">
        <BreakdownBars items={items[breakdown]} />
      </div>
    </section>
  );
}

/** Messages the AI could not classify; hidden when there are none. */
function unclassified(counts: Record<string, number>, label: string): BreakdownItem[] {
  return counts.unclassified
    ? [{ key: "unclassified", label, count: counts.unclassified, barClass: "bg-slate-500" }]
    : [];
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
  return (
    <div className="bg-brand-card p-4 min-w-0">
      <dt className="text-xs font-semibold text-slate-300">{label}</dt>
      <dd className="mt-1">
        <span className="block text-2xl font-extrabold text-white leading-tight">{value}</span>
        {hint && <span className="block text-xs text-slate-400 mt-0.5">{hint}</span>}
      </dd>
    </div>
  );
}

function HighRiskList({ cases }: { cases: HighRiskCase[] }) {
  const t = useTranslations("admin");
  const relativeDate = useRelativeDate();
  const [level, setLevel] = React.useState("all");
  const [page, setPage] = React.useState(1);
  const withLevel = (value: string) =>
    value === "all" ? cases : cases.filter((item) => item.riskLevel === value);
  const shown = withLevel(level);

  return (
    <section className="space-y-3">
      <div className="space-y-1">
        <h2 className="text-base font-bold text-white">{t("analytics.cases")}</h2>
        <p className="text-xs text-slate-400">{t("analytics.casesNote")}</p>
      </div>
      {cases.length > 0 && (
        <FilterChips
          label={t("fields.riskLevel")}
          value={level}
          onChange={(value) => {
            setLevel(value);
            setPage(1);
          }}
          options={[
            { value: "all", label: t("status.all"), count: cases.length },
            ...(["emergency", "high"] as const).map((value) => ({
              value,
              label: t(`safety.risk.${value}`),
              count: withLevel(value).length,
            })),
          ]}
        />
      )}
      {shown.length === 0 ? (
        <p className="py-4 text-sm text-slate-400">{t("analytics.casesEmpty")}</p>
      ) : (
        <PagedList
          page={paginate(shown, page)}
          onPageChange={setPage}
          getKey={(item) => item.messageId}
          renderItem={(item) => (
            <div className="flex items-center gap-3 px-4 py-3 min-h-16">
              <div className="flex-1 min-w-0 space-y-1">
                <p className="text-sm font-semibold text-white">
                  {t(`safety.intent.${item.intent ?? "unclassified"}`)}
                </p>
                <p className="flex flex-wrap gap-x-3 text-xs text-slate-400">
                  <time dateTime={item.createdAt}>{relativeDate(item.createdAt)}</time>
                  {item.safetyRule ? <bdi>{item.safetyRule}</bdi> : <span>{t("analytics.noRule")}</span>}
                </p>
              </div>
              <RiskBadge level={item.riskLevel} />
            </div>
          )}
        />
      )}
    </section>
  );
}
