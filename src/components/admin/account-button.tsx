"use client";

import * as React from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { LogOut } from "lucide-react";
import { useRouter } from "@/i18n/routing";
import { SecondaryButton } from "@/components/buttons/secondary-button";
import { useAdminSession } from "@/lib/admin/use-admin-session";
import { useAuthStore } from "@/lib/auth/auth-store";
import { ADMIN_LOGIN_PATH } from "@/lib/auth/roles";
import { AdminLanguageButton } from "./admin-language-button";
import { AdminSheet } from "./admin-sheet";
import { StaffAvatar } from "./staff-avatar";

/** Opens the signed-in person's own sheet: who they are, the language and signing out. */
export const AccountButton: React.FC = () => {
  const t = useTranslations("admin");
  const router = useRouter();
  const queryClient = useQueryClient();
  const signOut = useAuthStore((state) => state.signOut);
  const { fullName, role } = useAdminSession();
  const [isOpen, setIsOpen] = React.useState(false);

  const handleSignOut = async () => {
    await signOut();
    // Don't leave admin data in memory for the next person on this device.
    queryClient.clear();
    router.replace(ADMIN_LOGIN_PATH);
  };

  return (
    <>
      <button
        type="button"
        onClick={() => setIsOpen(true)}
        aria-label={t("account")}
        className="rounded-full cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
      >
        <StaffAvatar name={fullName} className="w-11 h-11" />
      </button>
      <AdminSheet
        open={isOpen}
        onClose={() => setIsOpen(false)}
        title={fullName}
        description={role ? t(`roles.${role}`) : undefined}
      >
        <div className="space-y-2.5">
          <AdminLanguageButton className="w-full h-12 rounded-lg text-sm bg-brand-card-light border-brand-border" />
          <SecondaryButton
            type="button"
            leftIcon={<LogOut className="w-4 h-4 rtl:-scale-x-100" />}
            onClick={handleSignOut}
          >
            {t("signOut")}
          </SecondaryButton>
        </div>
      </AdminSheet>
    </>
  );
};
