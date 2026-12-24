"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Archive, CheckCircle2, Send, Undo2 } from "lucide-react";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { SecondaryButton } from "@/components/buttons/secondary-button";
import { ConfirmActionDialog } from "./confirm-action-dialog";
import { cn } from "@/lib/utils";
import { availableActions } from "@/lib/admin/workflow";
import type { ContentStatus, WorkflowAction } from "@/lib/admin/types";
import type { StaffRole } from "@/lib/auth/roles";

export interface WorkflowActionsProps {
  role: StaffRole;
  status: ContentStatus;
  /** Resolves when the transition succeeded; the dialog closes then. */
  onAction: (action: WorkflowAction, note: string) => Promise<unknown>;
  isPending?: boolean;
  disabled?: boolean;
}

const ICONS: Record<WorkflowAction, React.ReactNode> = {
  submit: <Send className="w-4 h-4 rtl:-scale-x-100" />,
  approve: <CheckCircle2 className="w-4 h-4" />,
  return: <Undo2 className="w-4 h-4 rtl:-scale-x-100" />,
  retire: <Archive className="w-4 h-4" />,
};

/** The workflow buttons the current role may use on content in the given status. */
export const WorkflowActions: React.FC<WorkflowActionsProps> = ({
  role,
  status,
  onAction,
  isPending = false,
  disabled = false,
}) => {
  const t = useTranslations("admin");
  const [pendingAction, setPendingAction] = React.useState<WorkflowAction | null>(null);
  const actions = availableActions(role, status);

  if (actions.length === 0) return null;

  const handleConfirm = async (note: string) => {
    if (!pendingAction) return;
    try {
      await onAction(pendingAction, note);
      setPendingAction(null);
    } catch {
      // The caller reports the error; keep the dialog open so the user can retry.
    }
  };

  return (
    <>
      <div className="flex gap-2.5">
        {actions.map((action) => {
          const Button = action === "submit" || action === "approve" ? PrimaryButton : SecondaryButton;
          return (
            <Button
              key={action}
              type="button"
              disabled={disabled}
              leftIcon={ICONS[action]}
              className={cn("flex-1 min-w-0 px-3", action === "retire" && "text-rose-300")}
              onClick={() => setPendingAction(action)}
            >
              {t(`actions.${action}`)}
            </Button>
          );
        })}
      </div>

      {pendingAction && (
        <ConfirmActionDialog
          open
          onOpenChange={(open) => !open && setPendingAction(null)}
          title={t(`confirm.${pendingAction}.title`)}
          description={t(`confirm.${pendingAction}.description`)}
          confirmLabel={t(`actions.${pendingAction}`)}
          notePlaceholder={pendingAction === "return" ? t("confirm.return.notePlaceholder") : undefined}
          destructive={pendingAction === "retire"}
          isPending={isPending}
          onConfirm={handleConfirm}
        />
      )}
    </>
  );
};
