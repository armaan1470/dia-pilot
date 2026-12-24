"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import type { StaffRole } from "@/lib/auth/roles";
import { mockStaffIdentities } from "@/lib/mocks/admin";

// Dev-only mock staff session (NEXT_PUBLIC_ADMIN_MOCK=true). Lets the admin panel be
// exercised as Admin or Clinical Reviewer without real staff accounts.
interface MockSessionState {
  role: StaffRole;
  setRole: (role: StaffRole) => void;
}

export const useMockSessionStore = create<MockSessionState>()(
  persist(
    (set) => ({
      role: "admin",
      setRole: (role) => set({ role }),
    }),
    {
      name: "diapilot.admin-mock-session",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export function getMockActor() {
  const { role } = useMockSessionStore.getState();
  return { role, ...mockStaffIdentities[role] };
}
