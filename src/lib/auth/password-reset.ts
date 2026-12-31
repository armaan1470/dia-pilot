import { createClient, type AuthError, type SupabaseClient } from "@supabase/supabase-js";

/** Must match "Email OTP length" in the Supabase email provider settings. */
export const RESET_CODE_LENGTH = 6;
/** Supabase refuses a second email to the same address within this time. */
export const RESET_RESEND_SECONDS = 60;

/** Keys under `auth.reset.errors` in the message files. */
export type PasswordResetError =
  | "sendFailed"
  | "rateLimited"
  | "codeInvalid"
  | "samePassword"
  | "weakPassword"
  | "sessionExpired"
  | "failed";

/** The failure, or null when the step succeeded. */
type StepResult = Promise<PasswordResetError | null>;

export interface PasswordReset {
  requestCode: (email: string) => StepResult;
  verifyCode: (email: string, code: string) => StepResult;
  setPassword: (password: string) => StepResult;
}

const ERRORS_BY_CODE: Record<string, PasswordResetError> = {
  over_email_send_rate_limit: "rateLimited",
  over_request_rate_limit: "rateLimited",
  otp_expired: "codeInvalid",
  same_password: "samePassword",
  weak_password: "weakPassword",
  session_expired: "sessionExpired",
  session_not_found: "sessionExpired",
};

function toResetError(error: AuthError, fallback: PasswordResetError): PasswordResetError {
  if (error.name === "AuthSessionMissingError") return "sessionExpired";
  return ERRORS_BY_CODE[error.code ?? ""] ?? fallback;
}

/**
 * Forgot password with an emailed code. A correct code creates a Supabase session, so this
 * uses its own client that keeps the session in memory: the app stays signed out until the
 * new password is saved, and leaving halfway leaves nothing behind.
 */
export function createPasswordReset(): PasswordReset {
  let client: SupabaseClient | undefined;

  const getAuth = () => {
    client ??= createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
        process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
          detectSessionInUrl: false,
          storageKey: "diapilot-password-reset",
        },
      },
    );
    return client.auth;
  };

  return {
    // Supabase also reports success for an unknown email, so this never reveals who has an account.
    async requestCode(email) {
      const { error } = await getAuth().resetPasswordForEmail(email);
      return error ? toResetError(error, "sendFailed") : null;
    },

    async verifyCode(email, code) {
      const { error } = await getAuth().verifyOtp({ email, token: code, type: "recovery" });
      return error ? toResetError(error, "failed") : null;
    },

    async setPassword(password) {
      const auth = getAuth();
      const { error } = await auth.updateUser({ password });
      if (error) return toResetError(error, "failed");

      // Someone else may know the old password, so end every session on every device.
      const { error: signOutError } = await auth.signOut({ scope: "global" });
      if (signOutError) console.error("Old sessions were not ended:", signOutError.message);
      return null;
    },
  };
}
