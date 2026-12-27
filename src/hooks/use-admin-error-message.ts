"use client";

import { useTranslations } from "next-intl";
import { ApiError } from "@/lib/api/services";
import { ADMIN_ERROR_CODES, type AdminErrorCode } from "@/lib/admin/types";

/** Maps admin API errors to translated messages (admin.errors.*). */
export function useAdminErrorMessage() {
  const t = useTranslations("admin.errors");
  return (error: unknown): string => {
    const code = error instanceof ApiError ? error.message : "";
    return (ADMIN_ERROR_CODES as readonly string[]).includes(code)
      ? t(code as AdminErrorCode)
      : t("generic");
  };
}
