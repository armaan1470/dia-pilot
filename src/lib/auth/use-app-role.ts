"use client";

import * as React from "react";
import { createClient } from "@/lib/supabase/client";
import { useAuthStore } from "@/lib/auth/auth-store";
import { roleFromClaims, type AppRole } from "@/lib/auth/roles";

/** The signed-in user's role from the `app_role` JWT claim (null while loading or signed out). */
export function useAppRole(): { role: AppRole | null; isLoading: boolean } {
  const user = useAuthStore((state) => state.user);
  const authLoading = useAuthStore((state) => state.isLoading);
  const [resolved, setResolved] = React.useState<{ userId: string; role: AppRole | null } | null>(
    null,
  );

  React.useEffect(() => {
    if (!user) return;
    let cancelled = false;
    createClient()
      .auth.getClaims()
      .then(({ data }) => {
        if (!cancelled) setResolved({ userId: user.id, role: roleFromClaims(data?.claims) });
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (authLoading) return { role: null, isLoading: true };
  if (!user) return { role: null, isLoading: false };
  if (resolved?.userId !== user.id) return { role: null, isLoading: true };
  return { role: resolved.role, isLoading: false };
}
