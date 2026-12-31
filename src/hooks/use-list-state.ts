"use client";

import * as React from "react";
import { useSearchParams } from "next/navigation";

const SEARCH_DELAY_MS = 300;

/**
 * Search, filters, sort and page of a list, kept in the address so that coming back from an
 * item, or refreshing, shows the same list.
 */
export function useListState<Key extends string>(defaults: Record<Key, string>) {
  const params = useSearchParams();
  const [search, setLocalSearch] = React.useState(() => params.get("q") ?? "");
  const timer = React.useRef<ReturnType<typeof setTimeout>>(undefined);
  // Must not run after leaving, when the address belongs to another screen.
  React.useEffect(() => () => clearTimeout(timer.current), []);

  const values = Object.fromEntries(
    Object.entries<string>(defaults).map(([key, value]) => [key, params.get(key) ?? value]),
  ) as Record<Key, string>;
  const page = Number(params.get("page")) || 1;

  /** Values equal to their default are left out of the address. */
  const write = (changes: Record<string, string>) => {
    const next = new URLSearchParams(window.location.search);
    for (const [key, value] of Object.entries(changes)) {
      if (!value || value === (defaults as Record<string, string>)[key]) next.delete(key);
      else next.set(key, value);
    }
    const query = next.toString();
    window.history.replaceState(null, "", query ? `?${query}` : window.location.pathname);
  };

  const setSearch = (value: string) => {
    setLocalSearch(value);
    clearTimeout(timer.current);
    // Browsers limit how often the address may change, so wait for a pause in typing.
    timer.current = setTimeout(() => write({ q: value, page: "" }), SEARCH_DELAY_MS);
  };

  return {
    search,
    setSearch,
    values,
    /** Any change of filter or sort starts again at the first page. */
    setValues: (changes: Partial<Record<Key, string>>) =>
      write({ ...(changes as Record<string, string>), page: "" }),
    page,
    setPage: (value: number) => write({ page: value > 1 ? String(value) : "" }),
    clear: () => {
      clearTimeout(timer.current);
      setLocalSearch("");
      write({ ...defaults, q: "", page: "" });
    },
  };
}
