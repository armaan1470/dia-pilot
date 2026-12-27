"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { isAdminMockEnabled, type StaffRole } from "@/lib/auth/roles";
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

export interface AdminActor {
  role: StaffRole;
  userId: string;
  fullName: string;
}

let signedInActor: AdminActor | null = null;

/** AdminGuard sets the signed-in staff user here, for when mock mode is off. */
export function setSignedInActor(actor: AdminActor | null) {
  signedInActor = actor;
}

/** Who the demo data layer acts as: the mock staff user in mock mode, otherwise the signed-in one. */
export function getMockActor(): AdminActor {
  if (isAdminMockEnabled()) {
    const { role } = useMockSessionStore.getState();
    return { role, ...mockStaffIdentities[role] };
  }
  if (!signedInActor) throw new Error("No signed-in staff user");
  return signedInActor;
}
