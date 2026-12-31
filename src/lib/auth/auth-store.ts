"use client";

import { create } from "zustand";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/client";
import { isStaffRole, roleFromClaims } from "@/lib/auth/roles";
import type { Profile, RegisterPatientInput } from "@/types/auth";

interface AuthState {
  user: User | null;
  profile: Profile | null;
  isLoading: boolean;
  isGuest: boolean;
  error: string | null;

  initialize: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<{ success: boolean; error?: string }>;
  /** Signs in for the admin panel. Accounts without a staff role are signed out again. */
  signInAsStaff: (
    email: string,
    password: string
  ) => Promise<{ success: boolean; error?: string; notStaff?: boolean }>;
  signUp: (input: RegisterPatientInput) => Promise<{ success: boolean; error?: string }>;
  signInAsGuest: () => Promise<{ success: boolean; error?: string }>;
  signOut: () => Promise<void>;
  clearError: () => void;
}

const getErrorMessage = (err: unknown, fallback: string) =>
  err instanceof Error && err.message ? err.message : fallback;

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  profile: null,
  isLoading: true,
  isGuest: false,
  error: null,

  clearError: () => set({ error: null }),

  initialize: async () => {
    try {
      const supabase = createClient();
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        set({ user: null, profile: null, isGuest: false, isLoading: false });
        return;
      }

      // Fetch user profile
      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", user.id)
        .maybeSingle();

      const isGuest = user.is_anonymous || Boolean(profile?.is_guest);

      // If anonymous user has no profile row yet, create it
      if (user.is_anonymous && !profile) {
        const guestProfile: Partial<Profile> = {
          id: user.id,
          full_name: "Guest User",
          is_guest: true,
        };
        const { error: profileError } = await supabase.from("profiles").upsert(guestProfile);
        if (profileError) console.error("Guest profile was not saved:", profileError.message);
        set({
          user,
          profile: guestProfile as Profile,
          isGuest: true,
          isLoading: false,
        });
        return;
      }

      set({
        user,
        profile: profile as Profile | null,
        isGuest,
        isLoading: false,
      });

      // Listen for subsequent auth state changes
      supabase.auth.onAuthStateChange(async (_event, session) => {
        const currentUser = session?.user ?? null;
        if (!currentUser) {
          set({ user: null, profile: null, isGuest: false, isLoading: false });
          return;
        }

        const { data: updatedProfile } = await supabase
          .from("profiles")
          .select("*")
          .eq("id", currentUser.id)
          .maybeSingle();

        set({
          user: currentUser,
          profile: (updatedProfile as Profile) ?? null,
          isGuest: currentUser.is_anonymous || Boolean(updatedProfile?.is_guest),
          isLoading: false,
        });
      });
    } catch (err) {
      console.error("Auth initialization error:", err);
      set({ isLoading: false });
    }
  },

  signInWithEmail: async (email, password) => {
    set({ isLoading: true, error: null });
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error) {
        set({ isLoading: false, error: error.message });
        return { success: false, error: error.message };
      }

      const { data: profile } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", data.user.id)
        .maybeSingle();

      set({
        user: data.user,
        profile: profile as Profile | null,
        isGuest: false,
        isLoading: false,
      });

      return { success: true };
    } catch (err) {
      const msg = getErrorMessage(err, "Failed to sign in");
      set({ isLoading: false, error: msg });
      return { success: false, error: msg };
    }
  },

  signInAsStaff: async (email, password) => {
    const res = await get().signInWithEmail(email, password);
    if (!res.success) return res;

    const supabase = createClient();
    try {
      const { data, error } = await supabase.auth.getClaims();
      if (error) throw error;
      if (isStaffRole(roleFromClaims(data?.claims))) return { success: true };
    } catch (err) {
      await supabase.auth.signOut({ scope: "local" });
      set({ user: null, profile: null, isGuest: false, isLoading: false });
      return { success: false, error: getErrorMessage(err, "Failed to check the account role") };
    }

    // Local scope: a patient who lands here must not be signed out on their other devices.
    await supabase.auth.signOut({ scope: "local" });
    set({ user: null, profile: null, isGuest: false, isLoading: false });
    return { success: false, notStaff: true };
  },

  signUp: async (input: RegisterPatientInput) => {
    set({ isLoading: true, error: null });
    try {
      const supabase = createClient();
      const email = input.email.trim();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const currentUser = session?.user;
      let account: User | null;

      if (
        currentUser &&
        !currentUser.is_anonymous &&
        currentUser.email?.toLowerCase() === email.toLowerCase()
      ) {
        // An earlier attempt created this account but could not save its profile: only retry the save.
        account = currentUser;
      } else if (currentUser?.is_anonymous) {
        // Guest: upgrade the account in place so its user ID and history carry over.
        const { data, error } = await supabase.auth.updateUser({
          email,
          password: input.password,
        });
        if (error) {
          set({ isLoading: false, error: error.message });
          return { success: false, error: error.message };
        }
        account = data.user;
      } else {
        const { data, error } = await supabase.auth.signUp({
          email,
          password: input.password,
          options: {
            data: {
              full_name: input.fullName.trim(),
              phone: input.mobileNumber.trim(),
            },
          },
        });
        if (error) {
          set({ isLoading: false, error: error.message });
          return { success: false, error: error.message };
        }
        account = data.user;
      }

      if (!account) {
        set({ isLoading: false, error: "Registration failed" });
        return { success: false, error: "Registration failed" };
      }

      const newProfile: Partial<Profile> = {
        id: account.id,
        full_name: input.fullName.trim(),
        email,
        phone: input.mobileNumber.trim(),
        gender: input.gender,
        dob: input.dob ?? null,
        diabetes_type: input.diabetesType,
        is_guest: false,
      };

      const { error: profileError } = await supabase.from("profiles").upsert(newProfile);
      if (profileError) {
        set({ isLoading: false, error: profileError.message });
        return { success: false, error: profileError.message };
      }

      set({
        user: account,
        profile: newProfile as Profile,
        isGuest: false,
        isLoading: false,
      });

      return { success: true };
    } catch (err) {
      const msg = getErrorMessage(err, "Failed to register");
      set({ isLoading: false, error: msg });
      return { success: false, error: msg };
    }
  },

  signInAsGuest: async () => {
    set({ isLoading: true, error: null });
    try {
      const supabase = createClient();
      const { data, error } = await supabase.auth.signInAnonymously();

      if (error || !data.user) {
        const errorMsg = error?.message || "Failed to create anonymous user";
        set({ isLoading: false, error: errorMsg });
        return { success: false, error: errorMsg };
      }

      const guestProfile: Partial<Profile> = {
        id: data.user.id,
        full_name: "Guest User",
        is_guest: true,
      };

      const { error: profileError } = await supabase.from("profiles").upsert(guestProfile);
      if (profileError) {
        set({ isLoading: false, error: profileError.message });
        return { success: false, error: profileError.message };
      }

      set({
        user: data.user,
        profile: guestProfile as Profile,
        isGuest: true,
        isLoading: false,
      });

      return { success: true };
    } catch (err) {
      const msg = getErrorMessage(err, "Failed to sign in as guest");
      set({ isLoading: false, error: msg });
      return { success: false, error: msg };
    }
  },

  signOut: async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch (err) {
      console.error("Sign out error:", err);
    } finally {
      set({
        user: null,
        profile: null,
        isGuest: false,
        isLoading: false,
        error: null,
      });
    }
  },
}));
