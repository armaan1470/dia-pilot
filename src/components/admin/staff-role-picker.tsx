"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Check } from "lucide-react";
import { STAFF_ROLES, type StaffRole } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

export interface StaffRolePickerProps {
  value: StaffRole;
  onChange: (role: StaffRole) => void;
  disabled?: boolean;
}

export const StaffRolePicker: React.FC<StaffRolePickerProps> = ({ value, onChange, disabled }) => {
  const t = useTranslations("admin");
  return (
    <div role="radiogroup" aria-label={t("staff.role")} className="space-y-2">
      {STAFF_ROLES.map((role) => {
        const isSelected = role === value;
        return (
          <button
            key={role}
            type="button"
            role="radio"
            aria-checked={isSelected}
            aria-label={t(`roles.${role}`)}
            disabled={disabled}
            onClick={() => onChange(role)}
            className={cn(
              "w-full rounded-lg border px-4 py-2.5 flex items-center justify-between gap-3 text-start transition-all cursor-pointer active:scale-[0.99]",
              isSelected
                ? "bg-brand-teal/10 border-brand-teal/50 text-white"
                : "bg-brand-input border-brand-border text-slate-300 hover:text-white"
            )}
          >
            <span className="min-w-0">
              <span className="block text-sm font-semibold">{t(`roles.${role}`)}</span>
              <span className="block text-xs text-slate-400">{t(`staff.roleHints.${role}`)}</span>
            </span>
            {isSelected && <Check className="w-4 h-4 text-brand-teal flex-shrink-0" />}
          </button>
        );
      })}
    </div>
  );
};
