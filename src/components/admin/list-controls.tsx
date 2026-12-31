"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ArrowDownUp, SlidersHorizontal } from "lucide-react";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { SecondaryButton } from "@/components/buttons/secondary-button";
import { SearchInput } from "@/components/inputs/search-input";
import { AdminSheet } from "./admin-sheet";
import { Bone } from "./skeletons";
import { FilterChips, type FilterChipsProps, type FilterOption } from "./filter-chips";

export interface FilterGroup {
  key: string;
  label: string;
  options: FilterOption[];
  /** The value that filters nothing. */
  defaultValue: string;
}

export interface ListControlsProps {
  search: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder: string;
  chips: Omit<FilterChipsProps, "layout">;
  sort: FilterGroup;
  filters?: FilterGroup[];
  /** Current value of the sort and of each filter, by key. */
  values: Record<string, string>;
  onApply: (values: Record<string, string>) => void;
  /** Number of items a choice would show, for the button that applies it. */
  countFor: (values: Record<string, string>) => number;
  /** Number of items shown now. Undefined while loading. */
  total?: number;
}

/** Search, quick filter, and a sheet with the other filters and the sort order. */
export const ListControls: React.FC<ListControlsProps> = ({
  search,
  onSearchChange,
  searchPlaceholder,
  chips,
  sort,
  filters = [],
  values,
  onApply,
  countFor,
  total,
}) => {
  const t = useTranslations("admin.list");
  const [isOpen, setIsOpen] = React.useState(false);
  const groups = [sort, ...filters];
  const activeFilters = filters.filter((group) => values[group.key] !== group.defaultValue);
  const optionLabel = (group: FilterGroup) =>
    group.options.find((option) => option.value === values[group.key])?.label;
  const title = t(filters.length ? "sortAndFilter" : "sort");

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2.5">
        <SearchInput
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
          onClear={() => onSearchChange("")}
          placeholder={searchPlaceholder}
          aria-label={searchPlaceholder}
          // The field has its own clear button.
          className="[&::-webkit-search-cancel-button]:appearance-none"
        />
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={title}
          className="relative w-12 h-12 flex-shrink-0 rounded-lg bg-brand-input border border-brand-border flex items-center justify-center text-slate-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
        >
          <SlidersHorizontal className="w-5 h-5" />
          {activeFilters.length > 0 && (
            <span className="absolute -top-1.5 -end-1.5 min-w-5 h-5 px-1 rounded-full bg-white text-brand-dark text-xs font-bold leading-none flex items-center justify-center">
              {activeFilters.length}
            </span>
          )}
        </button>
      </div>

      <FilterChips {...chips} isLoading={total === undefined} />

      <div className="flex items-center justify-between gap-3 min-h-8 text-sm text-slate-400">
        <div aria-live="polite" className="min-w-0 truncate">
          {total === undefined ? <Bone className="h-3.5 w-20" /> : t("count", { count: total })}
          {activeFilters.map((group) => (
            <span key={group.key} className="ms-2 text-white font-semibold">
              {optionLabel(group)}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-1.5 flex-shrink-0 h-8 rounded-md font-semibold text-slate-200 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
        >
          <ArrowDownUp aria-hidden className="w-4 h-4" />
          {optionLabel(sort)}
        </button>
      </div>

      {isOpen && (
        <FilterSheet
          title={title}
          groups={groups}
          initial={values}
          countFor={countFor}
          onClose={() => setIsOpen(false)}
          onApply={(next) => {
            onApply(next);
            setIsOpen(false);
          }}
        />
      )}
    </div>
  );
};

/** Choices take effect with the button, so several can be made without the list jumping. */
function FilterSheet({
  title,
  groups,
  initial,
  countFor,
  onClose,
  onApply,
}: {
  title: string;
  groups: FilterGroup[];
  initial: Record<string, string>;
  countFor: (values: Record<string, string>) => number;
  onClose: () => void;
  onApply: (values: Record<string, string>) => void;
}) {
  const t = useTranslations("admin.list");
  const [draft, setDraft] = React.useState(() =>
    Object.fromEntries(groups.map((group) => [group.key, initial[group.key]])),
  );
  const isDefault = groups.every((group) => draft[group.key] === group.defaultValue);

  return (
    <AdminSheet
      open
      onClose={onClose}
      title={title}
      footer={
        <div className="flex gap-2.5">
          <SecondaryButton
            type="button"
            fullWidth={false}
            disabled={isDefault}
            onClick={() =>
              setDraft(Object.fromEntries(groups.map((group) => [group.key, group.defaultValue])))
            }
          >
            {t("reset")}
          </SecondaryButton>
          <PrimaryButton type="button" className="flex-1" onClick={() => onApply(draft)}>
            {t("show", { count: countFor(draft) })}
          </PrimaryButton>
        </div>
      }
    >
      <div className="space-y-5">
        {groups.map((group) => (
          <section key={group.key} className="space-y-2.5">
            <h3 className="text-sm font-bold text-white">{group.label}</h3>
            <FilterChips
              layout="wrap"
              label={group.label}
              options={group.options}
              value={draft[group.key]}
              onChange={(value) => setDraft((current) => ({ ...current, [group.key]: value }))}
            />
          </section>
        ))}
      </div>
    </AdminSheet>
  );
}
