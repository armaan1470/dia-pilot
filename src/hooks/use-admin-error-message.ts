"use client";

import { useTranslations } from "next-intl";
import { ApiError } from "@/lib/api/services";
import type { AdminErrorCode } from "@/lib/api/admin";

const KNOWN_CODES: readonly AdminErrorCode[] = [
  "not_found",
  "forbidden",
  "invalid_transition",
  "slug_taken",
  "self_role_change",
];

/** Maps admin API errors to translated messages (admin.errors.*). */
export function useAdminErrorMessage() {
  const t = useTranslations("admin.errors");
  return (error: unknown): string => {
    const code = error instanceof ApiError ? error.message : "";
    return (KNOWN_CODES as readonly string[]).includes(code)
      ? t(code as AdminErrorCode)
      : t("generic");
  };
}
