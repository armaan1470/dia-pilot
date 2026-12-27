"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useRouter } from "@/i18n/routing";
import { ChevronLeft } from "lucide-react";
import { IconButton } from "@/components/buttons/icon-button";
import { cn } from "@/lib/utils";

export interface BackButtonProps {
  onClick?: () => void;
  fallbackHref?: string;
  className?: string;
  variantStyle?: "glass" | "solid" | "ghost";
}

export const BackButton: React.FC<BackButtonProps> = ({
  onClick,
  fallbackHref,
  className,
  variantStyle = "glass",
}) => {
  const router = useRouter();
  const t = useTranslations("common");

  const handleBack = () => {
    if (onClick) {
      onClick();
      return;
    }

    if (typeof window !== "undefined" && window.history.length > 1) {
      router.back();
    } else if (fallbackHref) {
      router.push(fallbackHref);
    } else {
      router.push("/chat");
    }
  };

  return (
    <IconButton
      icon={<ChevronLeft className="w-5 h-5 rtl:rotate-180" />}
      onClick={handleBack}
      variantStyle={variantStyle}
      size="md"
      className={cn("flex-shrink-0 cursor-pointer", className)}
      aria-label={t("back")}
    />
  );
};

