"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useQueryClient } from "@tanstack/react-query";
import { FlaskConical, RotateCcw } from "lucide-react";
import { SegmentedControl } from "@/components/inputs/segmented-control";
import { showToast } from "@/components/feedback/app-toaster";
import { useMockSessionStore } from "@/lib/admin/mock-session";
import { resetMockAdminData } from "@/lib/mocks/admin-api";
import { adminQueryKeys } from "@/hooks/queries/use-admin";
import type { StaffRole } from "@/lib/auth/roles";

/** Dev-only card: switch the mock staff role and reset the demo data. */
export const MockSessionCard: React.FC = () => {
  const t = useTranslations("admin");
  const queryClient = useQueryClient();
  const role = useMockSessionStore((state) => state.role);
  const setRole = useMockSessionStore((state) => state.setRole);

  const handleReset = () => {
    resetMockAdminData();
    queryClient.invalidateQueries({ queryKey: adminQueryKeys.all });
    showToast(t("mock.resetDone"));
  };

  return (
    <section className="rounded-lg border border-amber-400/25 bg-amber-400/10 p-4 space-y-3">
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-lg bg-amber-400/15 border border-amber-400/25 flex items-center justify-center flex-shrink-0">
          <FlaskConical className="w-4.5 h-4.5 text-amber-300" />
        </div>
        <div className="min-w-0 space-y-0.5">
          <h2 className="text-sm font-bold text-amber-100">{t("mock.title")}</h2>
          <p className="text-xs leading-relaxed text-amber-100/70">{t("mock.description")}</p>
        </div>
      </div>

      <div className="space-y-1.5">
        <span className="text-[11px] font-semibold tracking-wider uppercase text-amber-100/60 px-1">
          {t("mock.viewAs")}
        </span>
        <SegmentedControl<StaffRole>
          ariaLabel={t("mock.viewAs")}
          size="sm"
          value={role}
          onChange={setRole}
          options={[
            { value: "admin", label: t("roles.admin") },
            { value: "clinical_reviewer", label: t("roles.clinical_reviewer") },
          ]}
        />
      </div>

      <button
        type="button"
        onClick={handleReset}
        className="flex items-center gap-1.5 text-xs font-semibold text-amber-200 hover:text-amber-100 transition-colors cursor-pointer px-1"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        {t("mock.reset")}
      </button>
    </section>
  );
};
