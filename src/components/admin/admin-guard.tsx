"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { EmptyState } from "@/components/feedback/empty-state";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { setSignedInActor } from "@/lib/admin/mock-session";
import { useAdminSession } from "@/lib/admin/use-admin-session";

const subscribeNoop = () => () => {};

/**
 * Client-side staff check for the admin area. Middleware does the same check on the
 * server and the backend enforces it on every write; this only avoids a flash of UI.
 */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  // Admin data and the mock session live in browser storage, so render on the client only.
  const isMounted = React.useSyncExternalStore(subscribeNoop, () => true, () => false);
  const { role, userId, fullName, isMock, isLoading } = useAdminSession();

  // Layout effect: the actor must be set before any admin screen loads or changes data.
  React.useLayoutEffect(() => {
    if (isMock || !role || !userId) return;
    setSignedInActor({ role, userId, fullName });
    return () => setSignedInActor(null);
  }, [isMock, role, userId, fullName]);

  if (!isMounted || isLoading) {
    return (
      <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark px-5 pt-24" role="status" aria-busy="true">
        <LoadingSkeleton type="list" count={4} />
      </div>
    );
  }

  if (!role) return <NoAccess />;

  return <>{children}</>;
}

function NoAccess() {
  const t = useTranslations("admin");
  const router = useRouter();
  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark">
      <EmptyState
        title={t("noAccess.title")}
        description={t("noAccess.description")}
        actionLabel={t("exit")}
        onAction={() => router.replace("/chat")}
      />
    </div>
  );
}
