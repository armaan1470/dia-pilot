"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { Plus } from "lucide-react";
import { CONTENT_STATUSES } from "@/lib/admin/types";
import { useRouter } from "@/i18n/routing";
import { IconButton } from "@/components/buttons/icon-button";
import { SearchInput } from "@/components/inputs/search-input";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { ErrorState } from "@/components/feedback/error-state";
import { EmptyState } from "@/components/feedback/empty-state";
import { AdminScreen } from "./admin-screen";
import { ContentListItem, type ContentListItemProps } from "./content-list-item";
import { StatusFilter, type StatusFilterValue } from "./status-filter";

/** Search + status filter state; the initial status can come from `?status=` (overview tiles). */
export function useContentListFilters() {
  const searchParams = useSearchParams();
  const initialStatus = searchParams.get("status");
  const [search, setSearch] = React.useState("");
  const [status, setStatus] = React.useState<StatusFilterValue>(
    (CONTENT_STATUSES as readonly string[]).includes(initialStatus ?? "")
      ? (initialStatus as StatusFilterValue)
      : "all",
  );
  const deferredSearch = React.useDeferredValue(search);
  return {
    search,
    setSearch,
    status,
    setStatus,
    filters: { search: deferredSearch, status },
  };
}

export interface ContentListScreenProps {
  title: string;
  searchPlaceholder: string;
  newLabel: string;
  newHref: string;
  canCreate: boolean;
  search: string;
  onSearchChange: (value: string) => void;
  status: StatusFilterValue;
  onStatusChange: (value: StatusFilterValue) => void;
  items: (ContentListItemProps & { id: string })[] | undefined;
  isLoading: boolean;
  isError: boolean;
  onRetry: () => void;
  /** Shows a back button, for lists that have no tab of their own. */
  backHref?: string;
  /** Extra content between the filters and the list. */
  children?: React.ReactNode;
}

/** Searchable, status-filtered list shared by the services and articles screens. */
export const ContentListScreen: React.FC<ContentListScreenProps> = ({
  title,
  searchPlaceholder,
  newLabel,
  newHref,
  canCreate,
  search,
  onSearchChange,
  status,
  onStatusChange,
  items,
  isLoading,
  isError,
  onRetry,
  backHref,
  children,
}) => {
  const t = useTranslations("admin.list");
  const tErrors = useTranslations("admin.errors");
  const router = useRouter();

  return (
    <AdminScreen
      header={{
        title,
        showBack: Boolean(backHref),
        fallbackHref: backHref,
        subtitle: items ? t("count", { count: items.length }) : undefined,
        rightAction: canCreate ? (
          <IconButton
            icon={<Plus className="w-5 h-5" />}
            onClick={() => router.push(newHref)}
            aria-label={newLabel}
            title={newLabel}
          />
        ) : undefined,
      }}
    >
      <SearchInput
        value={search}
        onChange={(event) => onSearchChange(event.target.value)}
        onClear={() => onSearchChange("")}
        placeholder={searchPlaceholder}
        aria-label={searchPlaceholder}
      />
      <StatusFilter value={status} onChange={onStatusChange} />
      {children}

      {isLoading ? (
        <LoadingSkeleton type="list" count={5} />
      ) : isError ? (
        <ErrorState
          title={t("loadError")}
          message={tErrors("generic")}
          retryLabel={t("retry")}
          onRetry={onRetry}
        />
      ) : items && items.length > 0 ? (
        <ul className="space-y-2.5">
          {items.map(({ id, ...item }) => (
            <li key={id}>
              <ContentListItem {...item} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState title={t("empty")} description={t("emptyHint")} showMascot={false} className="py-10" />
      )}
    </AdminScreen>
  );
};
