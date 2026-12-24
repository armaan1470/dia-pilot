"use client";

import { useAuthStore } from "@/lib/auth/auth-store";
import { useAppRole } from "@/lib/auth/use-app-role";
import { isAdminMockEnabled, isStaffRole, type StaffRole } from "@/lib/auth/roles";
import { useMockSessionStore } from "@/lib/admin/mock-session";
import { mockStaffIdentities } from "@/lib/mocks/admin";

export interface AdminSession {
  /** Null when the current user is not staff. */
  role: StaffRole | null;
  userId: string | null;
  fullName: string;
  isMock: boolean;
  isLoading: boolean;
}

export function useAdminSession(): AdminSession {
  const mockRole = useMockSessionStore((state) => state.role);
  const user = useAuthStore((state) => state.user);
  const profile = useAuthStore((state) => state.profile);
  const { role, isLoading } = useAppRole();

  if (isAdminMockEnabled()) {
    return { role: mockRole, ...mockStaffIdentities[mockRole], isMock: true, isLoading: false };
  }

  return {
    role: isStaffRole(role) ? role : null,
    userId: user?.id ?? null,
    fullName: profile?.full_name ?? "",
    isMock: false,
    isLoading,
  };
}
