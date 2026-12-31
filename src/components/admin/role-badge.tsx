"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { StaffRole } from "@/lib/auth/roles";

const roleStyles: Record<StaffRole, string> = {
  admin: "bg-brand-teal/15 text-brand-teal border-brand-teal/30",
  clinical_reviewer: "bg-violet-400/15 text-violet-300 border-violet-400/30",
};

export const RoleBadge: React.FC<{ role: StaffRole; className?: string }> = ({ role, className }) => {
  const t = useTranslations("admin.roles");
  return (
    <Badge
      className={cn(
        "border text-[11px] font-semibold px-2.5 py-0.5 rounded-full",
        roleStyles[role],
        className
      )}
    >
      {t(role)}
    </Badge>
  );
};
