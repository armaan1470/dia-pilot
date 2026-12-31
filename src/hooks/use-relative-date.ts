"use client";

import { useFormatter, useNow } from "next-intl";

const RELATIVE_LIMIT_MS = 30 * 24 * 60 * 60 * 1000;

/** "3 days ago" for recent dates, and the date itself for older ones. */
export function useRelativeDate() {
  const format = useFormatter();
  const now = useNow();
  return (value: string) => {
    const date = new Date(value);
    return now.getTime() - date.getTime() < RELATIVE_LIMIT_MS
      ? format.relativeTime(date, now)
      : format.dateTime(date, { dateStyle: "medium" });
  };
}
