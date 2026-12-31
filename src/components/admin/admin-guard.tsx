"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/routing";
import { showToast } from "@/components/feedback/app-toaster";
import { EmptyState } from "@/components/feedback/empty-state";
import { ChangePasswordScreen } from "@/components/admin/change-password-screen";
import { LoadingRegion } from "@/components/admin/query-view";
import { Bone, RowsSkeleton } from "@/components/admin/skeletons";
import { LoadError } from "@/components/admin/state-message";
import { adminQueryKeys } from "@/hooks/queries/use-admin";
import { useAdminErrorMessage } from "@/hooks/use-admin-error-message";
import { useAdminSession } from "@/lib/admin/use-admin-session";
import { useAuthStore } from "@/lib/auth/auth-store";
import { ADMIN_LOGIN_PATH } from "@/lib/auth/roles";

const subscribeNoop = () => () => {};

/** Backend answers that mean this login can't be used any more. */
const SESSION_ENDED = ["staff_access_removed", "forbidden", "unauthenticated", "invalid_token"];

/**
 * Client-side staff check for the admin area. The backend enforces the same rules on every
 * request; this shows the right screen and signs people out once their access is removed.
 */
export function AdminGuard({ children }: { children: React.ReactNode }) {
  // Admin data and the mock session live in browser storage, so render on the client only.
  const isMounted = React.useSyncExternalStore(subscribeNoop, () => true, () => false);
  const pathname = usePathname();
  const queryClient = useQueryClient();
  const errorMessage = useAdminErrorMessage();
  const { role, userId, isLoading, error, mustChangePassword } = useAdminSession();

  if (pathname === ADMIN_LOGIN_PATH) return <>{children}</>;

  // Signed out: AuthProvider is already redirecting to the staff login.
  if (!isMounted || isLoading || !userId) return <Loading />;

  if (error && SESSION_ENDED.includes(error.message)) {
    return <SessionEnded message={errorMessage(error)} />;
  }
  // A failed background refresh keeps the last known role.
  if (error && !role) {
    return (
      <div className="flex flex-col justify-center min-h-[100dvh] bg-brand-dark px-5 rtl:font-cairo">
        <LoadError
          error={error}
          onRetry={() => queryClient.refetchQueries({ queryKey: adminQueryKeys.me(userId) })}
        />
      </div>
    );
  }
  if (!role) return <NoAccess />;
  if (mustChangePassword) return <ChangePasswordScreen />;

  return <>{children}</>;
}

function Loading() {
  return (
    <div className="min-h-[100dvh] bg-brand-dark px-5 pt-5">
      <LoadingRegion>
        <div className="flex items-center justify-between pb-8">
          <Bone className="h-6 w-36" />
          <Bone className="w-11 h-11 rounded-full" />
        </div>
        <RowsSkeleton />
      </LoadingRegion>
    </div>
  );
}

function SessionEnded({ message }: { message: string }) {
  const router = useRouter();
  const queryClient = useQueryClient();
  const signOut = useAuthStore((state) => state.signOut);

  React.useEffect(() => {
    showToast(message, "error");
    signOut().then(() => {
      // Don't leave admin data in memory for the next person on this device.
      queryClient.clear();
      router.replace(ADMIN_LOGIN_PATH);
    });
  }, [message, signOut, queryClient, router]);

  return <Loading />;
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
