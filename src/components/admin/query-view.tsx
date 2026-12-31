"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { InlineLoadError, LoadError } from "./state-message";

export interface QueryState<T> {
  data: T | undefined;
  error: unknown;
  isFetching: boolean;
  refetch: () => unknown;
}

export interface QueryViewProps<T> {
  query: QueryState<T>;
  /** Placeholder in the shape of the content, so nothing jumps when it arrives. */
  skeleton: React.ReactNode;
  children: (data: T) => React.ReactNode;
}

/**
 * Loading, failed and loaded states of one request. When only a refresh fails, the content
 * stays and a line above it says that it may be old.
 */
export function QueryView<T>({ query, skeleton, children }: QueryViewProps<T>) {
  const t = useTranslations("admin.states");
  const { data, error, isFetching, refetch } = query;

  if (data === undefined) {
    return error ? (
      <LoadError error={error} onRetry={refetch} />
    ) : (
      <LoadingRegion>{skeleton}</LoadingRegion>
    );
  }
  return (
    <>
      {Boolean(error) && (
        <InlineLoadError message={t("stale")} onRetry={refetch} isRetrying={isFetching} />
      )}
      {children(data)}
    </>
  );
}

export const LoadingRegion: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const t = useTranslations("admin.states");
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">{t("loading")}</span>
      {children}
    </div>
  );
};
