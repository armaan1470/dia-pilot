"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { SearchX } from "lucide-react";
import { ApiError } from "@/lib/api/services";
import { AdminScreen } from "./admin-screen";
import { QueryView, type QueryState } from "./query-view";
import { EditorSkeleton } from "./skeletons";
import { StateMessage } from "./state-message";

export interface EditorRouteStateProps {
  title: string;
  backHref: string;
  query: QueryState<unknown>;
}

/** Shown before an editor has its item: loading, gone, or couldn't be loaded. */
export const EditorRouteState: React.FC<EditorRouteStateProps> = ({ title, backHref, query }) => {
  const t = useTranslations("admin.editor");
  const isGone = query.error instanceof ApiError && query.error.message === "not_found";

  return (
    // The editor has no tab bar, so showing one here would make the screen jump.
    <AdminScreen header={{ title, backHref }} actionBar={null}>
      {isGone ? (
        <StateMessage
          icon={SearchX}
          title={t("notFound")}
          description={t("notFoundHint")}
          action={{ label: t("backToList"), href: backHref }}
        />
      ) : (
        <QueryView query={query} skeleton={<EditorSkeleton />}>
          {() => null}
        </QueryView>
      )}
    </AdminScreen>
  );
};
