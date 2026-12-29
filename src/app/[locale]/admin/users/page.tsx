"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ChevronRight, Info } from "lucide-react";
import { SearchInput } from "@/components/inputs/search-input";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { showToast } from "@/components/feedback/app-toaster";
import { AdminScreen } from "@/components/admin/admin-screen";
import { RoleBadge } from "@/components/admin/role-badge";
import { UserRoleDialog } from "@/components/admin/user-role-dialog";
import { useAdminUsers, useSetUserRole } from "@/hooks/queries/use-admin";
import { useAdminErrorMessage } from "@/hooks/use-admin-error-message";
import { useAdminSession } from "@/lib/admin/use-admin-session";
import { canManageUsers } from "@/lib/admin/workflow";
import { MAX_LISTED_USERS, type AdminUser } from "@/lib/admin/types";
import type { AppRole } from "@/lib/auth/roles";

export default function AdminUsersScreen() {
  const t = useTranslations("admin");
  const session = useAdminSession();
  const canManage = canManageUsers(session.role);
  const errorMessage = useAdminErrorMessage();
  const [search, setSearch] = React.useState("");
  const deferredSearch = React.useDeferredValue(search);
  const users = useAdminUsers(deferredSearch, canManage);
  const setRole = useSetUserRole();
  const [editing, setEditing] = React.useState<AdminUser | null>(null);

  if (!canManage) {
    return (
      <AdminScreen header={{ title: t("users.title") }}>
        <EmptyState
          title={t("noAccess.adminOnlyTitle")}
          description={t("noAccess.adminOnlyDescription")}
          showMascot={false}
          className="py-10"
        />
      </AdminScreen>
    );
  }

  const handleSave = async (role: Exclude<AppRole, "guest">) => {
    if (!editing) return;
    try {
      await setRole.mutateAsync({ userId: editing.id, role });
      showToast(t("users.roleUpdated"));
      setEditing(null);
    } catch (error) {
      showToast(errorMessage(error), "error");
    }
  };

  return (
    <AdminScreen header={{ title: t("users.title"), subtitle: t("users.subtitle") }}>
      <SearchInput
        value={search}
        onChange={(event) => setSearch(event.target.value)}
        onClear={() => setSearch("")}
        placeholder={t("users.search")}
        aria-label={t("users.search")}
      />

      {users.isLoading ? (
        <LoadingSkeleton type="list" count={5} />
      ) : users.isError ? (
        <ErrorState
          title={t("list.loadError")}
          message={errorMessage(users.error)}
          retryLabel={t("list.retry")}
          onRetry={() => users.refetch()}
        />
      ) : users.data && users.data.length > 0 ? (
        <ul className="space-y-2.5">
          {users.data.map((user) => {
            const isSelf = user.id === session.userId;
            return (
              <li key={user.id}>
                <button
                  type="button"
                  disabled={isSelf}
                  onClick={() => setEditing(user)}
                  className="w-full rounded-lg bg-brand-card hover:bg-brand-card-light border border-brand-border hover:border-brand-teal/40 p-3.5 flex items-center gap-3 text-start cursor-pointer active:scale-[0.99] transition-all shadow-sm disabled:cursor-default disabled:hover:bg-brand-card disabled:hover:border-brand-border disabled:active:scale-100 group"
                >
                  <div className="w-10 h-10 rounded-lg bg-brand-card-light border border-brand-border flex items-center justify-center text-sm font-black text-white flex-shrink-0">
                    {user.fullName.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center gap-2 min-w-0">
                      <h4 className="text-sm font-bold text-white truncate">{user.fullName}</h4>
                      {isSelf && (
                        <span className="text-[11px] font-semibold text-brand-teal flex-shrink-0">
                          {t("users.you")}
                        </span>
                      )}
                    </div>
                    {user.email && (
                      <p className="text-xs text-slate-400 truncate" dir="ltr">
                        {user.email}
                      </p>
                    )}
                    <div className="flex items-center gap-2 flex-wrap">
                      <RoleBadge role={user.role} />
                      {user.signInMethods.length > 0 && (
                        <span className="text-[11px] text-slate-500">
                          {t("users.signIn")}:{" "}
                          {user.signInMethods.map((method) => t(`users.methods.${method}`)).join(" · ")}
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-500 font-mono truncate" dir="ltr">
                      {t("users.userId")}: {user.id}
                    </p>
                  </div>
                  {!isSelf && (
                    <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 rtl:rotate-180 transition-colors flex-shrink-0" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState title={t("users.empty")} description={t("list.emptyHint")} showMascot={false} className="py-10" />
      )}

      {users.data && users.data.length >= MAX_LISTED_USERS && (
        <p className="text-xs text-slate-400 text-center">
          {t("users.limitNote", { count: MAX_LISTED_USERS })}
        </p>
      )}

      <div className="rounded-lg border border-brand-border bg-brand-card p-3 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-brand-teal flex-shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed text-slate-400">{t("users.guestNote")}</p>
      </div>

      {editing && (
        <UserRoleDialog
          user={editing}
          onClose={() => setEditing(null)}
          onSave={handleSave}
          isPending={setRole.isPending}
        />
      )}
    </AdminScreen>
  );
}
