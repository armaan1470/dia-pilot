"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { EmptyState } from "@/components/feedback/empty-state";
import { AdminScreen } from "./admin-screen";
import { useAdminErrorMessage } from "@/hooks/use-admin-error-message";

export interface EditorRouteStateProps {
  title: string;
  fallbackHref: string;
  isLoading: boolean;
  error: unknown;
}

/** Loading / not-found / error screen shown before an editor has its record. */
export const EditorRouteState: React.FC<EditorRouteStateProps> = ({
  title,
  fallbackHref,
  isLoading,
  error,
}) => {
  const t = useTranslations("admin");
  const router = useRouter();
  const errorMessage = useAdminErrorMessage();

  return (
    <AdminScreen header={{ title, backHref: fallbackHref }}>
      {isLoading ? (
        <div role="status" aria-busy="true" className="space-y-4">
          <LoadingSkeleton type="detailCard" count={3} />
        </div>
      ) : (
        <EmptyState
          title={errorMessage(error)}
          description={t("editor.notFoundHint")}
          actionLabel={t("editor.backToList")}
          onAction={() => router.replace(fallbackHref)}
          showMascot={false}
          className="py-10"
        />
      )}
    </AdminScreen>
  );
};
