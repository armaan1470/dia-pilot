"use client";

import * as React from "react";
import { useFormatter, useTranslations } from "next-intl";
import { MessageSquare, ShieldCheck } from "lucide-react";
import { AccountButton } from "@/components/admin/account-button";
import { AdminScreen } from "@/components/admin/admin-screen";
import { BreakdownBars, type BreakdownItem } from "@/components/admin/breakdown-bars";
import { DailyBarChart } from "@/components/admin/daily-bar-chart";
import { FilterChips } from "@/components/admin/filter-chips";
import { PagedList } from "@/components/admin/list-panel";
import { QueryView, type QueryState } from "@/components/admin/query-view";
import { RiskBadge, riskStyles } from "@/components/admin/risk-badge";
import { SectionTitle } from "@/components/admin/section-title";
import { AnalyticsSkeleton, RowsSkeleton } from "@/components/admin/skeletons";
import { LoadError, StateMessage } from "@/components/admin/state-message";
import { SegmentedControl } from "@/components/inputs/segmented-control";
import { useAnalytics, useHighRiskCases } from "@/hooks/queries/use-admin";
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
  const [period, setPeriod] = React.useState<Period>("30");
  const summary = useAnalytics(Number(period));
  const cases = useHighRiskCases(Number(period));
  const bothFailed = summary.error && cases.error && !summary.data && !cases.data;
  const longest = PERIODS[PERIODS.length - 1];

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
      {bothFailed ? (
        <LoadError
          error={summary.error}
          onRetry={() => {
            summary.refetch();
            cases.refetch();
          }}
        />
      ) : (
        <>
          <QueryView query={summary} skeleton={<AnalyticsSkeleton />}>
            {(data) =>
              data.usage.messages > 0 ? (
                <Summary summary={data} />
              ) : (
                <StateMessage
                  icon={MessageSquare}
                  title={t("analytics.empty")}
                  description={t(period === longest ? "analytics.emptyHint" : "analytics.emptyPeriodHint")}
                  action={
                    period === longest
                      ? undefined
                      : {
                          label: t("analytics.showLongest", { days: Number(longest) }),
                          onClick: () => setPeriod(longest),
                        }
                  }
                />
              )
            }
          </QueryView>
          {summary.data?.usage.messages !== 0 && <HighRiskSection key={period} query={cases} />}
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
      <SectionTitle>{t("analytics.breakdown")}</SectionTitle>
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

function HighRiskSection({ query }: { query: QueryState<HighRiskCase[]> }) {
  const t = useTranslations("admin");
  return (
    <section className="space-y-3">
      <div className="space-y-1">
        <SectionTitle>{t("analytics.cases")}</SectionTitle>
        <p className="text-xs leading-relaxed text-slate-400">{t("analytics.casesNote")}</p>
      </div>
      <QueryView query={query} skeleton={<RowsSkeleton rows={4} />}>
        {(cases) =>
          cases.length > 0 ? (
            <HighRiskList cases={cases} />
          ) : (
            <StateMessage icon={ShieldCheck} tone="good" title={t("analytics.casesEmpty")} />
          )
        }
      </QueryView>
    </section>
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
    <>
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
      {shown.length === 0 ? (
        <StateMessage icon={ShieldCheck} tone="good" title={t("analytics.levelEmpty")} />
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
                <p className="text-xs text-slate-400 break-words">
                  {item.safetyRule ? <bdi>{item.safetyRule}</bdi> : t("analytics.noRule")}
                </p>
              </div>
              <div className="flex flex-col items-end gap-1 flex-shrink-0">
                <RiskBadge level={item.riskLevel} />
                <time dateTime={item.createdAt} className="text-xs text-slate-400">
                  {relativeDate(item.createdAt)}
                </time>
              </div>
            </div>
          )}
        />
      )}
    </>
  );
}
