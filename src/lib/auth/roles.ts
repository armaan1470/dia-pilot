// App roles come from the `app_role` JWT claim set by the Supabase custom access token hook
// (supabase/migrations/20261231000000_staff_accounts.sql). Staff and patients are separate accounts. Never read roles from user_metadata.

export type AppRole = "guest" | "patient" | "clinical_reviewer" | "admin";

export type StaffRole = Extract<AppRole, "admin" | "clinical_reviewer">;

export const STAFF_ROLES: readonly StaffRole[] = ["admin", "clinical_reviewer"];

const APP_ROLES: readonly AppRole[] = ["guest", "patient", "clinical_reviewer", "admin"];

/** Staff sign-in page. It sits under /admin but must stay reachable without a staff session. */
export const ADMIN_LOGIN_PATH = "/admin/login";

export function isStaffRole(role: AppRole | null | undefined): role is StaffRole {
  return role === "admin" || role === "clinical_reviewer";
}

/** Null when the claims can't be read, or for a role that opens nothing, such as removed staff. */
export function roleFromClaims(claims: Record<string, unknown> | null | undefined): AppRole | null {
  if (!claims) return null;
  if (claims.is_anonymous === true) return "guest";
  if (claims.app_role === undefined) return "patient";
  return APP_ROLES.find((role) => role === claims.app_role) ?? null;
}

/**
 * Dev-only: lets the admin panel run without a staff account, using mock users and
 * browser-local mock data. Must stay off in production.
 */
export function isAdminMockEnabled(): boolean {
  return process.env.NEXT_PUBLIC_ADMIN_MOCK === "true";
}
