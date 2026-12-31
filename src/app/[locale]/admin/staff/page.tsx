"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { ChevronRight, Info, UserPlus } from "lucide-react";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { SectionHeader } from "@/components/navigation/section-header";
import { LoadingSkeleton } from "@/components/feedback/loading-skeleton";
import { EmptyState } from "@/components/feedback/empty-state";
import { ErrorState } from "@/components/feedback/error-state";
import { showToast } from "@/components/feedback/app-toaster";
import { AddStaffDialog } from "@/components/admin/add-staff-dialog";
import { AdminScreen } from "@/components/admin/admin-screen";
import { ConfirmActionDialog } from "@/components/admin/confirm-action-dialog";
import { ManageStaffDialog } from "@/components/admin/manage-staff-dialog";
import { RoleBadge } from "@/components/admin/role-badge";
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
import { useAdminSession } from "@/lib/admin/use-admin-session";
import { canManageStaff } from "@/lib/admin/workflow";
import type { StaffMember, StaffWithPassword } from "@/lib/admin/types";
import { cn } from "@/lib/utils";

type OpenDialog =
  | { type: "add" }
  | { type: "manage" | "reset" | "remove"; member: StaffMember }
  | { type: "password"; member: StaffWithPassword };

export default function AdminStaffScreen() {
  const t = useTranslations("admin");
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

  if (!canManage) {
    return (
      <AdminScreen header={{ title: t("staff.title") }}>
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

  const groups = [
    { key: "active", members: staff.data?.filter((member) => member.isActive) ?? [] },
    { key: "removed", members: staff.data?.filter((member) => !member.isActive) ?? [] },
  ] as const;

  return (
    <AdminScreen header={{ title: t("staff.title"), subtitle: t("staff.subtitle") }}>
      <PrimaryButton
        type="button"
        leftIcon={<UserPlus className="w-4 h-4" />}
        onClick={() => setDialog({ type: "add" })}
      >
        {t("staff.add")}
      </PrimaryButton>

      {staff.isLoading ? (
        <LoadingSkeleton type="list" count={4} />
      ) : staff.isError ? (
        <ErrorState
          title={t("list.loadError")}
          message={errorMessage(staff.error)}
          retryLabel={t("list.retry")}
          onRetry={() => staff.refetch()}
        />
      ) : (
        groups.map(
          ({ key, members }) =>
            members.length > 0 && (
              <section key={key}>
                <SectionHeader title={t(`staff.${key}`)} />
                <ul className="space-y-2.5">
                  {members.map((member) => (
                    <li key={member.id}>
                      <StaffRow
                        member={member}
                        isSelf={member.id === session.userId}
                        onOpen={() => setDialog({ type: "manage", member })}
                      />
                    </li>
                  ))}
                </ul>
              </section>
            )
        )
      )}

      <div className="rounded-lg border border-brand-border bg-brand-card p-3 flex items-start gap-2.5">
        <Info className="w-4 h-4 text-brand-teal flex-shrink-0 mt-0.5" />
        <p className="text-xs leading-relaxed text-slate-400">{t("staff.note")}</p>
      </div>

      <section>
        <SectionHeader title={t("staff.history.title")} />
        {history.isLoading ? (
          <LoadingSkeleton type="list" count={2} />
        ) : history.isError ? (
          <ErrorState
            title={t("list.loadError")}
            message={errorMessage(history.error)}
            retryLabel={t("list.retry")}
            onRetry={() => history.refetch()}
          />
        ) : (
          <StaffHistory events={history.data ?? []} />
        )}
      </section>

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
  const t = useTranslations("admin.staff");
  return (
    <button
      type="button"
      disabled={isSelf}
      onClick={onOpen}
      className="w-full rounded-lg bg-brand-card hover:bg-brand-card-light border border-brand-border hover:border-brand-teal/40 p-3.5 flex items-center gap-3 text-start cursor-pointer active:scale-[0.99] transition-all shadow-sm disabled:cursor-default disabled:hover:bg-brand-card disabled:hover:border-brand-border disabled:active:scale-100 group"
    >
      <span
        className={cn(
          "w-10 h-10 rounded-lg bg-brand-card-light border border-brand-border flex items-center justify-center text-sm font-black text-white flex-shrink-0",
          !member.isActive && "opacity-50"
        )}
      >
        {member.fullName.charAt(0).toUpperCase()}
      </span>
      <span className="flex-1 min-w-0 space-y-1">
        <span className="flex items-center gap-2 min-w-0">
          <span className="text-sm font-bold text-white truncate">{member.fullName}</span>
          {isSelf && (
            <span className="text-[11px] font-semibold text-brand-teal flex-shrink-0">{t("you")}</span>
          )}
        </span>
        {member.email && (
          <span className="block text-xs text-slate-400 truncate" dir="ltr">
            {member.email}
          </span>
        )}
        <span className="flex items-center gap-2 flex-wrap">
          <RoleBadge role={member.role} />
          {member.isActive && member.mustChangePassword && (
            <span className="text-[11px] text-amber-200">{t("temporary")}</span>
          )}
        </span>
      </span>
      {!isSelf && (
        <ChevronRight className="w-4 h-4 text-slate-500 group-hover:text-slate-300 rtl:rotate-180 transition-colors flex-shrink-0" />
      )}
    </button>
  );
}
