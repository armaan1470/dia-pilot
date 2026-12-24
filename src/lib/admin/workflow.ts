import type { StaffRole } from "@/lib/auth/roles";
import type { ContentStatus, WorkflowAction } from "./types";

// Content workflow (plan WS2.3):
//   draft → pending_approval → approved → retired
//   pending_approval → draft (returned with a note)
const TRANSITIONS: Record<WorkflowAction, { from: ContentStatus; to: ContentStatus }> = {
  submit: { from: "draft", to: "pending_approval" },
  approve: { from: "pending_approval", to: "approved" },
  return: { from: "pending_approval", to: "draft" },
  retire: { from: "approved", to: "retired" },
};

// Draft RBAC matrix (plan §4). Open points from Q-RBAC-3 default to separation of duties:
// admins do not approve, reviewers do not edit. Flip here once the client answers.
const ADMIN_CAN_APPROVE = false;
const REVIEWER_CAN_EDIT = false;

export interface StaffPermissions {
  createContent: boolean;
  editDraft: boolean;
  submit: boolean;
  approve: boolean;
  returnToDraft: boolean;
  retire: boolean;
  manageRoles: boolean;
}

export const PERMISSIONS: Record<StaffRole, StaffPermissions> = {
  admin: {
    createContent: true,
    editDraft: true,
    submit: true,
    approve: ADMIN_CAN_APPROVE,
    returnToDraft: ADMIN_CAN_APPROVE,
    retire: true,
    manageRoles: true,
  },
  clinical_reviewer: {
    createContent: REVIEWER_CAN_EDIT,
    editDraft: REVIEWER_CAN_EDIT,
    submit: false,
    approve: true,
    returnToDraft: true,
    retire: false,
    manageRoles: false,
  },
};

const ACTION_PERMISSION: Record<WorkflowAction, keyof StaffPermissions> = {
  submit: "submit",
  approve: "approve",
  return: "returnToDraft",
  retire: "retire",
};

export function nextStatus(action: WorkflowAction): ContentStatus {
  return TRANSITIONS[action].to;
}

export function canTransition(status: ContentStatus, action: WorkflowAction): boolean {
  return TRANSITIONS[action].from === status;
}

export function canPerform(role: StaffRole, status: ContentStatus, action: WorkflowAction): boolean {
  return canTransition(status, action) && PERMISSIONS[role][ACTION_PERMISSION[action]];
}

export function availableActions(role: StaffRole, status: ContentStatus): WorkflowAction[] {
  return (Object.keys(TRANSITIONS) as WorkflowAction[]).filter((action) =>
    canPerform(role, status, action),
  );
}

export function canEditContent(role: StaffRole, status: ContentStatus): boolean {
  return status === "draft" && PERMISSIONS[role].editDraft;
}

/** First publish keeps "1.0"; each re-publish bumps the minor: "1.0" → "1.1". */
export function publishedVersion(version: string, previouslyPublished: boolean): string {
  if (!previouslyPublished) return version;
  const [major = "1", minor = "0"] = version.split(".");
  return `${major}.${Number(minor) + 1}`;
}
