"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Plus } from "lucide-react";
import { useContentItems } from "@/hooks/queries/use-admin";
import { useListState } from "@/hooks/use-list-state";
import type { ContentItem, ContentKind } from "@/lib/admin/content-items";
import { matchesSearch, paginate } from "@/lib/admin/list-tools";
import { RISK_LEVELS } from "@/lib/admin/safety";
import { CONTENT_STATUSES } from "@/lib/admin/types";
import { useAdminSession } from "@/lib/admin/use-admin-session";
import { PERMISSIONS } from "@/lib/admin/workflow";
import { AccountButton } from "./account-button";
import { AdminScreen, FloatingAction } from "./admin-screen";
import { ContentKindTabs } from "./content-kind-tabs";
import { ContentRow, KIND_ICONS } from "./content-row";
import { ListControls, type FilterGroup } from "./list-controls";
import { PagedList } from "./list-panel";
import { NoResults } from "./no-results";
import { QueryView } from "./query-view";
import { RowsSkeleton } from "./skeletons";
import { StateMessage } from "./state-message";

const ALL = "all";
const DEFAULTS = { status: ALL, sort: "recent", category: ALL, risk: ALL };
type Values = typeof DEFAULTS;

const riskRank = (item: ContentItem) => (item.riskLevel ? RISK_LEVELS.indexOf(item.riskLevel) : -1);

function matchesFilters(item: ContentItem, { category, risk }: Pick<Values, "category" | "risk">) {
  return (
    (category === ALL || item.category?.en === category) && (risk === ALL || item.riskLevel === risk)
  );
}

function sortItems(items: ContentItem[], sort: string, locale: "ar" | "en"): ContentItem[] {
  const byRecent = (a: ContentItem, b: ContentItem) => b.updatedAt.localeCompare(a.updatedAt);
  const compare: Record<string, (a: ContentItem, b: ContentItem) => number> = {
    oldest: (a, b) => byRecent(b, a),
    title: (a, b) => a.title[locale].localeCompare(b.title[locale], locale),
    risk: (a, b) => riskRank(b) - riskRank(a) || byRecent(a, b),
  };
  return [...items].sort(compare[sort] ?? byRecent);
}

export interface ContentListScreenProps {
  kind: ContentKind;
  /** Extra button in the header. */
  headerAction?: React.ReactNode;
  /** Shown under the list. */
  footnote?: string;
}

/** The list of services, articles or safety rules. */
export const ContentListScreen: React.FC<ContentListScreenProps> = ({ kind, headerAction, footnote }) => {
  const t = useTranslations("admin");
  const locale = useLocale() as "ar" | "en";
  const { role } = useAdminSession();
  const content = useContentItems(kind);
  const { search, setSearch, values, setValues, page, setPage, clear } = useListState(DEFAULTS);

  const all = content.data ?? [];
  const isEmpty = content.data?.length === 0;
  const canCreate = Boolean(role && PERMISSIONS[role].createContent);
  const found = all.filter((item) => matchesSearch(search, [item.title.ar, item.title.en, item.slug]));
  const withStatus = (items: ContentItem[], status: string) =>
    status === ALL ? items : items.filter((item) => item.status === status);
  const filtered = found.filter((item) => matchesFilters(item, values));
  const shown = sortItems(withStatus(filtered, values.status), values.sort, locale);

  const option = (value: string, label: string) => ({ value, label });
  const sort: FilterGroup = {
    key: "sort",
    label: t("list.sortBy"),
    defaultValue: DEFAULTS.sort,
    options: ["recent", "oldest", "title", ...(kind === "safety" ? ["risk"] : [])].map((value) =>
      option(value, t(`list.sorts.${value as "recent" | "oldest" | "title" | "risk"}`)),
    ),
  };
  const filters: FilterGroup[] = [];
  if (kind === "articles") {
    const categories = new Map(all.map(({ category }) => [category?.en ?? "", category?.[locale] ?? ""]));
    filters.push({
      key: "category",
      label: t("fields.category"),
      defaultValue: ALL,
      options: [
        option(ALL, t("status.all")),
        ...[...categories]
          .map(([value, label]) => option(value, label))
          .sort((a, b) => a.label.localeCompare(b.label, locale)),
      ],
    });
  }
  if (kind === "safety") {
    filters.push({
      key: "risk",
      label: t("fields.riskLevel"),
      defaultValue: ALL,
      options: [
        option(ALL, t("status.all")),
        ...[...RISK_LEVELS].reverse().map((level) => option(level, t(`safety.risk.${level}`))),
      ],
    });
  }

  return (
    <AdminScreen
      header={{
        title: t("nav.content"),
        action: (
          <>
            {headerAction}
            <AccountButton />
          </>
        ),
      }}
      toolbar={<ContentKindTabs current={kind} />}
      floatingAction={
        // An empty list offers this in its message instead.
        canCreate && !isEmpty ? (
          <FloatingAction label={t(`list.new.${kind}`)} href={`/admin/${kind}/new`} />
        ) : undefined
      }
    >
      {(content.isPending || all.length > 0) && (
        <ListControls
          search={search}
          onSearchChange={setSearch}
          searchPlaceholder={t(`list.search.${kind}`)}
          chips={{
            label: t("editor.meta.status"),
            value: values.status,
            onChange: (status) => setValues({ status }),
            options: [ALL, ...CONTENT_STATUSES].map((value) => ({
              value,
              label: t(`status.${value as "all"}`),
              count: content.data && withStatus(filtered, value).length,
            })),
          }}
          sort={sort}
          filters={filters}
          values={values}
          onApply={setValues}
          countFor={(draft) =>
            withStatus(
              found.filter((item) => matchesFilters(item, { ...values, ...draft })),
              values.status,
            ).length
          }
          total={content.data && shown.length}
        />
      )}

      <QueryView query={content} skeleton={<RowsSkeleton />}>
        {() =>
          isEmpty ? (
            <StateMessage
              icon={KIND_ICONS[kind]}
              title={t(`states.none.${kind}`)}
              description={t(canCreate ? "states.createHint" : "states.waitHint")}
              action={
                canCreate
                  ? { label: t(`list.new.${kind}`), icon: Plus, href: `/admin/${kind}/new` }
                  : undefined
              }
            />
          ) : shown.length > 0 ? (
            <PagedList
              page={paginate(shown, page)}
              onPageChange={setPage}
              getKey={(item) => item.id}
              renderItem={(item) => <ContentRow item={item} />}
            />
          ) : (
            <NoResults search={search} onClear={clear} />
          )
        }
      </QueryView>

      {footnote && <p className="text-xs leading-relaxed text-slate-400 px-1">{footnote}</p>}
    </AdminScreen>
  );
};
