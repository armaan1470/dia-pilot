"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { SearchX, X } from "lucide-react";
import { StateMessage } from "./state-message";

/** The list has items, but none fit the search and filters. */
export const NoResults: React.FC<{ search: string; onClear: () => void }> = ({ search, onClear }) => {
  const t = useTranslations("admin.states");
  const term = search.trim();
  return (
    <StateMessage
      icon={SearchX}
      title={term ? t("noResultsFor", { term }) : t("noResults")}
      description={t("noResultsHint")}
      action={{ label: t("clear"), icon: X, onClick: onClear }}
    />
  );
};
