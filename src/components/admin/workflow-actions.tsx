"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Archive, CheckCircle2, Send, Undo2 } from "lucide-react";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { SecondaryButton } from "@/components/buttons/secondary-button";
import { ConfirmActionDialog } from "./confirm-action-dialog";
import { cn } from "@/lib/utils";
import { availableActions, type WorkflowState } from "@/lib/admin/workflow";
import type { WorkflowAction } from "@/lib/admin/types";
import type { StaffRole } from "@/lib/auth/roles";

export interface WorkflowActionsProps {
  role: StaffRole;
  state: WorkflowState;
  /** Resolves when the transition succeeded; the dialog closes then. */
  onAction: (action: WorkflowAction, note: string) => Promise<unknown>;
  isPending?: boolean;
  disabled?: boolean;
  /** The user worked on this item, so someone else has to approve it. */
  isOwnWork?: boolean;
}

const ICONS: Record<WorkflowAction, React.ReactNode> = {
  submit: <Send className="w-4 h-4 rtl:-scale-x-100" />,
  approve: <CheckCircle2 className="w-4 h-4" />,
  return: <Undo2 className="w-4 h-4 rtl:-scale-x-100" />,
  retire: <Archive className="w-4 h-4" />,
};

/** The workflow buttons the current role may use on an item in its current state. */
export const WorkflowActions: React.FC<WorkflowActionsProps> = ({
  role,
  state,
  onAction,
  isPending = false,
  disabled = false,
  isOwnWork = false,
}) => {
  const t = useTranslations("admin");
  const [pendingAction, setPendingAction] = React.useState<WorkflowAction | null>(null);
  const actions = availableActions(role, state).filter(
    (action) => !(isOwnWork && action === "approve"),
  );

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
              className={cn(
                "min-w-0 px-3",
                // Leaves room for the longer label of the main action beside it.
                action === "retire" && actions.length > 1 ? "flex-none w-auto" : "flex-1",
                action === "retire" && "text-rose-300",
              )}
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
