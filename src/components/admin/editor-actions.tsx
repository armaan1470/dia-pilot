"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Archive, MoreVertical } from "lucide-react";
import { IconButton } from "@/components/buttons/icon-button";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { SecondaryButton } from "@/components/buttons/secondary-button";
import { AdminActionBar } from "./admin-screen";
import { AdminSheet } from "./admin-sheet";
import { ConfirmActionDialog } from "./confirm-action-dialog";
import { availableActions, canEditContent, type WorkflowState } from "@/lib/admin/workflow";
import type { WorkflowAction } from "@/lib/admin/types";
import type { StaffRole } from "@/lib/auth/roles";

export interface EditorActionsProps {
  role: StaffRole;
  /** Undefined while creating a new item. */
  state?: WorkflowState;
  /** The user worked on this item, so someone else has to approve it. */
  isOwnWork: boolean;
  isDirty: boolean;
  isSaving: boolean;
  onSave: () => void;
  /** Resolves when the transition succeeded; the dialog closes then. */
  onAction: (action: WorkflowAction, note: string) => Promise<unknown>;
  isActionPending: boolean;
  /** Something that stops saving, shown above the buttons. */
  warning?: React.ReactNode;
}

/**
 * One row with the next step for the item: save while there are changes, then submit or approve.
 * Retiring is rare and hard to undo, so it sits behind a menu.
 */
export const EditorActions: React.FC<EditorActionsProps> = ({
  role,
  state,
  isOwnWork,
  isDirty,
  isSaving,
  onSave,
  onAction,
  isActionPending,
  warning,
}) => {
  const t = useTranslations("admin");
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [confirming, setConfirming] = React.useState<WorkflowAction | null>(null);

  const actions = state ? availableActions(role, state) : [];
  const isEditable = !state || canEditContent(role, state.approvalStatus);
  const nextStep = isDirty
    ? undefined
    : actions.find((action) => action === "submit" || (action === "approve" && !isOwnWork));
  const canReturn = actions.includes("return");
  const canRetire = actions.includes("retire");

  if (!isEditable && !nextStep && !canReturn && !canRetire) return null;

  const handleConfirm = async (note: string) => {
    if (!confirming) return;
    try {
      await onAction(confirming, note);
      setConfirming(null);
    } catch {
      // The caller reports the error; keep the dialog open so the user can retry.
    }
  };

  return (
    <>
      <AdminActionBar>
        {warning ||
          (state && isDirty && (
            <p className="text-xs text-amber-200 text-center">{t("editor.unsaved")}</p>
          ))}
        <div className="flex gap-2.5">
          {canRetire && (
            <IconButton
              icon={<MoreVertical className="w-5 h-5" />}
              variantStyle="solid"
              className="w-12 h-12 rounded-lg flex-shrink-0"
              onClick={() => setIsMenuOpen(true)}
              aria-label={t("actions.more")}
            />
          )}
          {canReturn && (
            <SecondaryButton
              type="button"
              className="flex-auto w-auto min-w-0 px-2"
              onClick={() => setConfirming("return")}
            >
              {t("actions.return")}
            </SecondaryButton>
          )}
          {nextStep ? (
            <PrimaryButton
              type="button"
              className="flex-auto w-auto min-w-0 px-2"
              onClick={() => setConfirming(nextStep)}
            >
              {t(`actions.${nextStep}`)}
            </PrimaryButton>
          ) : (
            isEditable && (
              <PrimaryButton
                type="button"
                className="flex-auto w-auto min-w-0 px-2"
                isLoading={isSaving}
                disabled={Boolean(state) && !isDirty}
                onClick={onSave}
              >
                {t(state ? "editor.save" : "editor.create")}
              </PrimaryButton>
            )
          )}
        </div>
      </AdminActionBar>

      <AdminSheet open={isMenuOpen} onClose={() => setIsMenuOpen(false)} title={t("actions.more")}>
        <SecondaryButton
          type="button"
          className="text-rose-300"
          leftIcon={<Archive className="w-4 h-4" />}
          disabled={isDirty}
          onClick={() => {
            setIsMenuOpen(false);
            setConfirming("retire");
          }}
        >
          {t("actions.retire")}
        </SecondaryButton>
        <p className="text-xs leading-relaxed text-slate-400 px-1 pt-2.5">
          {t(isDirty ? "editor.unsaved" : "confirm.retire.description")}
        </p>
      </AdminSheet>

      {confirming && (
        <ConfirmActionDialog
          open
          onOpenChange={(open) => !open && setConfirming(null)}
          title={t(`confirm.${confirming}.title`)}
          description={t(`confirm.${confirming}.description`)}
          confirmLabel={t(`actions.${confirming}`)}
          notePlaceholder={confirming === "return" ? t("confirm.return.notePlaceholder") : undefined}
          destructive={confirming === "retire"}
          isPending={isActionPending}
          onConfirm={handleConfirm}
        />
      )}
    </>
  );
};
