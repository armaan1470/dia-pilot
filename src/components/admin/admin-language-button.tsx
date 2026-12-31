"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { Globe } from "lucide-react";
import { usePathname, useRouter } from "@/i18n/routing";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Switches the admin panel between Arabic and English. Staff can't reach the patient settings. */
export const AdminLanguageButton: React.FC<{ className?: string }> = ({ className }) => {
  const t = useTranslations("admin");
  const router = useRouter();
  const pathname = usePathname();
  const other = useLocale() === "ar" ? "en" : "ar";

  return (
    <Button
      type="button"
      lang={other}
      onClick={() => router.replace(pathname, { locale: other })}
      className={cn(
        "h-11 rounded-full px-4 gap-1.5 text-xs font-bold bg-white/10 hover:bg-white/20 text-white border border-white/15 cursor-pointer",
        className,
      )}
    >
      <Globe className="w-4 h-4" />
      {t("switchLanguage")}
    </Button>
  );
};
