"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CircleCheck } from "lucide-react";
import { useAdminSession } from "@/lib/admin/use-admin-session";
import { workQueue, type ContentItem } from "@/lib/admin/content-items";
import { ContentRow } from "./content-row";
import { ListPanel } from "./list-panel";

const VISIBLE = 3;

/** What the signed-in person has to do next, then what is waiting for someone else. */
export const WorkQueue: React.FC<{ items: ContentItem[] }> = ({ items }) => {
  const t = useTranslations("admin.home");
  const { role, userId } = useAdminSession();
  if (!role) return null;
  const { mine, waiting } = workQueue(items, role, userId);

  const reason = (item: ContentItem) => {
    if (item.status === "pending_approval") return t("toReview");
    return t(item.isReturned ? "returned" : "draft");
  };

  return (
    <>
      {mine.length > 0 ? (
        <section className="rounded-xl bg-brand-dark-blue p-1.5">
          <h2 className="px-3 pt-2.5 pb-3 text-lg font-bold text-white">
            {t("needsYou", { count: mine.length })}
          </h2>
          <QueueList items={mine} note={reason} />
        </section>
      ) : (
        <section className="flex items-start gap-3 py-2">
          <CircleCheck aria-hidden className="w-6 h-6 text-emerald-400 flex-shrink-0" />
          <div className="space-y-0.5">
            <h2 className="text-lg font-bold text-white leading-tight">{t("allDone")}</h2>
            <p className="text-sm text-slate-400">{t(`allDoneHint.${role}`)}</p>
          </div>
        </section>
      )}

      {waiting.length > 0 && (
        <section className="space-y-2.5">
          <h2 className="text-base font-bold text-white">{t("waiting", { count: waiting.length })}</h2>
          <QueueList items={waiting} />
        </section>
      )}
    </>
  );
};

function QueueList({ items, note }: { items: ContentItem[]; note?: (item: ContentItem) => string }) {
  const t = useTranslations("admin.home");
  const [showAll, setShowAll] = React.useState(false);
  const shown = showAll ? items : items.slice(0, VISIBLE);

  return (
    <ListPanel>
      {shown.map((item) => (
        <li key={item.id}>
          <ContentRow item={item} showKind note={note?.(item)} />
        </li>
      ))}
      {items.length > shown.length && (
        <li>
          <button
            type="button"
            onClick={() => setShowAll(true)}
            className="w-full h-12 text-sm font-semibold text-brand-teal cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-teal"
          >
            {t("showAll", { count: items.length })}
          </button>
        </li>
      )}
    </ListPanel>
  );
}
