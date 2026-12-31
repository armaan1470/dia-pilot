import type { StaffRole } from "@/lib/auth/roles";
import type { ContentStatus, WorkflowAction } from "./types";

/** What the workflow needs to know about an item. */
export interface WorkflowState {
  approvalStatus: ContentStatus;
  isLive: boolean;
}

// Content workflow, mirrored from the backend (src/content/content-workflow.ts):
//   draft → pending_approval → approved
//   pending_approval → draft (returned with a note)
//   approved → draft (edited; the approved version stays live until the edit is approved)
//   anything live → retired
const TRANSITIONS: Record<
  WorkflowAction,
  { isAllowed: (state: WorkflowState) => boolean; to: ContentStatus }
> = {
  submit: { isAllowed: (state) => state.approvalStatus === "draft", to: "pending_approval" },
  approve: { isAllowed: (state) => state.approvalStatus === "pending_approval", to: "approved" },
  return: { isAllowed: (state) => state.approvalStatus === "pending_approval", to: "draft" },
  retire: { isAllowed: (state) => state.isLive, to: "retired" },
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
  manageStaff: boolean;
}

export const PERMISSIONS: Record<StaffRole, StaffPermissions> = {
  admin: {
    createContent: true,
    editDraft: true,
    submit: true,
    approve: ADMIN_CAN_APPROVE,
    returnToDraft: ADMIN_CAN_APPROVE,
    retire: true,
    manageStaff: true,
  },
  clinical_reviewer: {
    createContent: REVIEWER_CAN_EDIT,
    editDraft: REVIEWER_CAN_EDIT,
    submit: false,
    approve: true,
    returnToDraft: true,
    retire: false,
    manageStaff: false,
  },
};

const ACTION_PERMISSION: Record<WorkflowAction, keyof StaffPermissions> = {
  submit: "submit",
  approve: "approve",
  return: "returnToDraft",
  retire: "retire",
};

/** Nobody approves an item they wrote or submitted, even after a change of role. */
export function isOwnWork(item: { contributors: string[] }, userId: string | null): boolean {
  return userId !== null && item.contributors.includes(userId);
}

export function nextStatus(action: WorkflowAction): ContentStatus {
  return TRANSITIONS[action].to;
}

export function canTransition(state: WorkflowState, action: WorkflowAction): boolean {
  return TRANSITIONS[action].isAllowed(state);
}

export function canPerform(role: StaffRole, state: WorkflowState, action: WorkflowAction): boolean {
  return canTransition(state, action) && PERMISSIONS[role][ACTION_PERMISSION[action]];
}

export function availableActions(role: StaffRole, state: WorkflowState): WorkflowAction[] {
  return (Object.keys(TRANSITIONS) as WorkflowAction[]).filter((action) =>
    canPerform(role, state, action),
  );
}

export function canEditContent(role: StaffRole, status: ContentStatus): boolean {
  return (status === "draft" || status === "approved") && PERMISSIONS[role].editDraft;
}

/** First publish keeps "1.0"; each re-publish bumps the minor: "1.0" → "1.1". */
export function publishedVersion(version: string, previouslyPublished: boolean): string {
  if (!previouslyPublished) return version;
  const [major = "1", minor = "0"] = version.split(".");
  return `${major}.${Number(minor) + 1}`;
}

export function canManageStaff(role: StaffRole | null): boolean {
  return Boolean(role && PERMISSIONS[role].manageStaff);
}
