"use client";

import { useAuthStore } from "@/lib/auth/auth-store";
import { useAppRole } from "@/lib/auth/use-app-role";
import { isAdminMockEnabled, isStaffRole, type StaffRole } from "@/lib/auth/roles";
import { useMockSessionStore } from "@/lib/admin/mock-session";
import { useAdminMe } from "@/hooks/queries/use-admin";
import type { ApiError } from "@/lib/api/services";
import { mockStaffIdentities } from "@/lib/mocks/admin";

export interface AdminSession {
  /** Null when the current user is not staff. */
  role: StaffRole | null;
  userId: string | null;
  fullName: string;
  /** Still using a temporary password. */
  mustChangePassword: boolean;
  isMock: boolean;
  isLoading: boolean;
  /** The staff account could not be loaded, or no longer has access. */
  error: ApiError | null;
}

/** The signed-in staff member. The role comes from the backend, because a login token can be old. */
export function useAdminSession(): AdminSession {
  const mockRole = useMockSessionStore((state) => state.role);
  const user = useAuthStore((state) => state.user);
  const { role: claimedRole, isLoading } = useAppRole();
  const isStaff = !isAdminMockEnabled() && isStaffRole(claimedRole);
  const me = useAdminMe(user?.id ?? "", isStaff);

  if (isAdminMockEnabled()) {
    return {
      role: mockRole,
      ...mockStaffIdentities[mockRole],
      mustChangePassword: false,
      isMock: true,
      isLoading: false,
      error: null,
    };
  }

  return {
    role: me.data?.role ?? null,
    userId: user?.id ?? null,
    fullName: me.data?.fullName ?? "",
    mustChangePassword: me.data?.mustChangePassword ?? false,
    isMock: false,
    isLoading: isLoading || (isStaff && me.isPending),
    error: isStaff ? me.error : null,
  };
}
