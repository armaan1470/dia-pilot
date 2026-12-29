"use client";

import * as React from "react";
import { useFormatter, useTranslations } from "next-intl";
import { cn } from "@/lib/utils";
import type { AnalyticsSummary } from "@/lib/admin/safety";

/** Messages per day. Touching or hovering a day shows its numbers; the table lists them all. */
export const DailyBarChart: React.FC<{ daily: AnalyticsSummary["daily"] }> = ({ daily }) => {
  const t = useTranslations("admin.analytics");
  const format = useFormatter();
  const [selected, setSelected] = React.useState<number | null>(null);

  const max = Math.max(1, ...daily.map((day) => day.messages));
  const active = daily[selected ?? daily.length - 1] ?? daily[daily.length - 1];
  // The backend sends calendar days, so they must not shift with the viewer's time zone.
  const formatDay = (date: string) =>
    format.dateTime(new Date(`${date}T00:00:00Z`), { day: "numeric", month: "short", timeZone: "UTC" });

  return (
    <div className="space-y-2">
      <p className="text-xs font-semibold text-white">
        {t("dayValue", {
          date: formatDay(active.date),
          count: active.messages,
          highRisk: active.highRisk,
        })}
      </p>
      <div
        aria-hidden
        className="h-32 flex items-stretch border-b border-brand-border"
        onPointerLeave={() => setSelected(null)}
      >
        {daily.map((day, index) => (
          <div
            key={day.date}
            className={cn("flex-1 min-w-0 flex items-end justify-center", daily.length > 31 ? "px-[0.5px]" : "px-px")}
            onPointerEnter={() => setSelected(index)}
            onPointerDown={() => setSelected(index)}
          >
            <div
              className={cn(
                "w-full max-w-6 rounded-t-[4px] transition-colors",
                day === active ? "bg-brand-teal" : "bg-brand-teal/50",
              )}
              style={{ height: `${(day.messages / max) * 100}%`, minHeight: day.messages ? 2 : 0 }}
            />
          </div>
        ))}
      </div>
      <div aria-hidden className="flex justify-between text-[11px] text-slate-400">
        <span>{formatDay(daily[0].date)}</span>
        <span>{formatDay(daily[daily.length - 1].date)}</span>
      </div>
      <details className="text-xs text-slate-300">
        <summary className="cursor-pointer text-cyan-400 font-semibold">{t("table")}</summary>
        <div className="max-h-60 overflow-y-auto mt-2">
          <table className="w-full tabular-nums">
            <thead className="text-slate-400">
              <tr>
                <th scope="col" className="text-start font-semibold py-1">{t("date")}</th>
                <th scope="col" className="text-end font-semibold py-1">{t("messages")}</th>
                <th scope="col" className="text-end font-semibold py-1">{t("highRisk")}</th>
              </tr>
            </thead>
            <tbody>
              {daily.map((day) => (
                <tr key={day.date} className="border-t border-brand-border">
                  <td className="py-1">{formatDay(day.date)}</td>
                  <td className="py-1 text-end">{day.messages}</td>
                  <td className="py-1 text-end">{day.highRisk}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
};
