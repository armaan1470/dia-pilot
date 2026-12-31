"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { ChevronRight } from "lucide-react";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { showToast } from "@/components/feedback/app-toaster";
import { SegmentedControl } from "@/components/inputs/segmented-control";
import { AccountButton } from "@/components/admin/account-button";
import { AddStaffDialog } from "@/components/admin/add-staff-dialog";
import { AdminScreen, FloatingAction } from "@/components/admin/admin-screen";
import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";
import { ListControls } from "@/components/admin/list-controls";
import { PagedList } from "@/components/admin/list-panel";
import { ManageStaffDialog } from "@/components/admin/manage-staff-dialog";
import { StaffAvatar } from "@/components/admin/staff-avatar";
import { StaffHistory } from "@/components/admin/staff-history";
import { TemporaryPasswordDialog } from "@/components/admin/temporary-password-dialog";
import {
  useAddStaff,
  useChangeStaffRole,
  useRemoveStaff,
  useResetStaffPassword,
  useRestoreStaff,
  useStaff,
  useStaffHistory,
} from "@/hooks/queries/use-admin";
import { useAdminErrorMessage } from "@/hooks/use-admin-error-message";
import { useListState } from "@/hooks/use-list-state";
import { matchesSearch, paginate } from "@/lib/admin/list-tools";
import { useAdminSession } from "@/lib/admin/use-admin-session";
import { canManageStaff } from "@/lib/admin/workflow";
import type { StaffMember, StaffWithPassword } from "@/lib/admin/types";
import { STAFF_ROLES } from "@/lib/auth/roles";

type OpenDialog =
  | { type: "add" }
  | { type: "manage" | "reset" | "remove"; member: StaffMember }
  | { type: "password"; member: StaffWithPassword };

const ALL = "all";
const DEFAULTS = { view: "people", access: "active", role: ALL, sort: "name" };
type Values = typeof DEFAULTS;

export default function AdminStaffScreen() {
  const t = useTranslations("admin");
  const locale = useLocale();
  const session = useAdminSession();
  const canManage = canManageStaff(session.role);
  const errorMessage = useAdminErrorMessage();
  const staff = useStaff(canManage);
  const history = useStaffHistory(canManage);
  const add = useAddStaff();
  const changeRole = useChangeStaffRole();
  const resetPassword = useResetStaffPassword();
  const remove = useRemoveStaff();
  const restore = useRestoreStaff();
  const [dialog, setDialog] = React.useState<OpenDialog | null>(null);
  const close = () => setDialog(null);
  const { search, setSearch, values, setValues, page, setPage, clear } = useListState(DEFAULTS);

  if (!canManage) {
    return (
      <AdminScreen header={{ title: t("staff.title"), action: <AccountButton /> }}>
        <EmptyState
          title={t("noAccess.adminOnlyTitle")}
          description={t("noAccess.adminOnlyDescription")}
          showMascot={false}
          className="py-10"
        />
      </AdminScreen>
    );
  }

  /** Runs a change, then moves on. The dialog stays open when it fails, so it can be retried. */
  const run = async <T,>(work: Promise<T>, onDone: (result: T) => void) => {
    try {
      onDone(await work);
    } catch (error) {
      showToast(errorMessage(error), "error");
    }
  };
  const showPassword = (member: StaffWithPassword) => setDialog({ type: "password", member });
  const closeWith = (message: string) => () => {
    showToast(message);
    close();
  };

  const found = (staff.data ?? []).filter((member) =>
    matchesSearch(search, [member.fullName, member.email]),
  );
  const withFilters = ({ access, role }: Pick<Values, "access" | "role">) =>
    found.filter(
      (member) =>
        (access === ALL || member.isActive === (access === "active")) &&
        (role === ALL || member.role === role),
    );
  const shown = withFilters(values).sort(
    (a, b) =>
      (values.sort === "role" ? STAFF_ROLES.indexOf(a.role) - STAFF_ROLES.indexOf(b.role) : 0) ||
      a.fullName.localeCompare(b.fullName, locale),
  );

  return (
    <AdminScreen
      header={{ title: t("staff.title"), action: <AccountButton /> }}
      toolbar={
        <SegmentedControl
          ariaLabel={t("staff.title")}
          value={values.view}
          onChange={(view) => setValues({ view })}
          options={[
            { value: "people", label: t("staff.people") },
            { value: "history", label: t("staff.history.title") },
          ]}
        />
      }
      floatingAction={
        values.view === "history" ? undefined : (
          <FloatingAction label={t("staff.add")} onClick={() => setDialog({ type: "add" })} />
        )
      }
    >
      {values.view === "history" ? (
        history.data ? (
          <StaffHistory events={history.data} page={page} onPageChange={setPage} />
        ) : history.isError ? (
          <ErrorState
            title={t("list.loadError")}
            message={errorMessage(history.error)}
            retryLabel={t("list.retry")}
            onRetry={() => history.refetch()}
          />
        ) : (
          <LoadingSkeleton type="list" count={4} />
        )
      ) : (
        <>
          <ListControls
            search={search}
            onSearchChange={setSearch}
            searchPlaceholder={t("staff.search")}
            chips={{
              label: t("staff.access"),
              value: values.access,
              onChange: (access) => setValues({ access }),
              options: (["active", "removed", ALL] as const).map((access) => ({
                value: access,
                label: access === ALL ? t("status.all") : t(`staff.${access as "active" | "removed"}`),
                count: staff.data && withFilters({ access, role: values.role }).length,
              })),
            }}
            sort={{
              key: "sort",
              label: t("list.sortBy"),
              defaultValue: DEFAULTS.sort,
              options: [
                { value: "name", label: t("list.sorts.title") },
                { value: "role", label: t("staff.role") },
              ],
            }}
            filters={[
              {
                key: "role",
                label: t("staff.role"),
                defaultValue: ALL,
                options: [
                  { value: ALL, label: t("status.all") },
                  ...STAFF_ROLES.map((role) => ({ value: role, label: t(`roles.${role}`) })),
                ],
              },
            ]}
            values={values}
            onApply={setValues}
            countFor={(draft) => withFilters({ ...values, ...draft }).length}
            total={staff.data && shown.length}
          />

          {staff.isLoading ? (
            <LoadingSkeleton type="list" count={4} />
          ) : !staff.data ? (
            <ErrorState
              title={t("list.loadError")}
              message={errorMessage(staff.error)}
              retryLabel={t("list.retry")}
              onRetry={() => staff.refetch()}
            />
          ) : shown.length > 0 ? (
            <PagedList
              page={paginate(shown, page)}
              onPageChange={setPage}
              getKey={(member) => member.id}
              renderItem={(member) => (
                <StaffRow
                  member={member}
                  isSelf={member.id === session.userId}
                  onOpen={() => setDialog({ type: "manage", member })}
                />
              )}
            />
          ) : (
            <EmptyState
              title={t("list.noMatch")}
              description={t("list.noMatchHint")}
              actionLabel={t("list.clear")}
              onAction={clear}
              showMascot={false}
            />
          )}

          <p className="text-xs leading-relaxed text-slate-400 px-1">{t("staff.note")}</p>
        </>
      )}

      {dialog?.type === "add" && (
        <AddStaffDialog
          onClose={close}
          onAdd={(input) => run(add.mutateAsync(input), showPassword)}
          isPending={add.isPending}
        />
      )}
      {dialog?.type === "manage" && (
        <ManageStaffDialog
          member={dialog.member}
          onClose={close}
          onSaveRole={(role) =>
            run(changeRole.mutateAsync({ id: dialog.member.id, role }), closeWith(t("staff.roleUpdated")))
          }
          onRestore={(role) => run(restore.mutateAsync({ id: dialog.member.id, role }), showPassword)}
          onResetPassword={() => setDialog({ type: "reset", member: dialog.member })}
          onRemove={() => setDialog({ type: "remove", member: dialog.member })}
          isPending={changeRole.isPending || restore.isPending}
        />
      )}
      {dialog?.type === "reset" && (
        <ConfirmActionDialog
          open
          onOpenChange={(open) => !open && close()}
          title={t("staff.confirmReset.title")}
          description={t("staff.confirmReset.description", { name: dialog.member.fullName })}
          confirmLabel={t("staff.resetPassword")}
          onConfirm={() => run(resetPassword.mutateAsync(dialog.member.id), showPassword)}
          isPending={resetPassword.isPending}
        />
      )}
      {dialog?.type === "remove" && (
        <ConfirmActionDialog
          open
          onOpenChange={(open) => !open && close()}
          title={t("staff.confirmRemove.title")}
          description={t("staff.confirmRemove.description", { name: dialog.member.fullName })}
          confirmLabel={t("staff.remove")}
          onConfirm={() => run(remove.mutateAsync(dialog.member.id), closeWith(t("staff.removedToast")))}
          isPending={remove.isPending}
          destructive
        />
      )}
      {dialog?.type === "password" && (
        <TemporaryPasswordDialog member={dialog.member} onClose={close} />
      )}
    </AdminScreen>
  );
}

function StaffRow({
  member,
  isSelf,
  onOpen,
}: {
  member: StaffMember;
  isSelf: boolean;
  onOpen: () => void;
}) {
  const t = useTranslations("admin");
  return (
    <button
      type="button"
      disabled={isSelf}
      onClick={onOpen}
      className="w-full px-4 py-3 min-h-16 flex items-center gap-3 text-start cursor-pointer active:bg-brand-card-light transition-colors outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand-teal disabled:cursor-default disabled:active:bg-transparent"
    >
      <StaffAvatar name={member.fullName} className={member.isActive ? undefined : "opacity-50"} />
      <span className="flex-1 min-w-0 space-y-0.5">
        <span className="flex items-baseline gap-2 min-w-0">
          <span className="text-sm font-semibold text-white truncate">{member.fullName}</span>
          {isSelf && <span className="text-xs text-slate-400 flex-shrink-0">{t("staff.you")}</span>}
        </span>
        {member.email && (
          <span className="block text-xs text-slate-400 truncate">
            <bdi>{member.email}</bdi>
          </span>
        )}
        <span className="flex flex-wrap gap-x-3 text-xs">
          <span className="font-semibold text-slate-200">{t(`roles.${member.role}`)}</span>
          {member.isActive
            ? member.mustChangePassword && (
                <span className="text-amber-200">{t("staff.temporary")}</span>
              )
            : <span className="text-rose-300">{t("staff.removed")}</span>}
        </span>
      </span>
      {!isSelf && (
        <ChevronRight aria-hidden className="w-4 h-4 text-slate-400 rtl:rotate-180 flex-shrink-0" />
      )}
    </button>
  );
}
