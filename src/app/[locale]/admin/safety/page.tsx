"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { Button } from "@/components/ui/button";
import { AdminSheet } from "@/components/admin/admin-sheet";
import { ContentListScreen } from "@/components/admin/content-list-screen";
import { SafetyTestForm } from "@/components/admin/safety-test-form";

export default function AdminSafetyRulesScreen() {
  const t = useTranslations("admin.safety");
  const [isTesting, setIsTesting] = React.useState(false);

  return (
    <>
      <ContentListScreen
        kind="safety"
        footnote={t("builtInNote")}
        headerAction={
          <Button
            type="button"
            onClick={() => setIsTesting(true)}
            className="h-11 rounded-full px-3 text-xs font-semibold bg-brand-card hover:bg-brand-card-light text-white border border-brand-border cursor-pointer"
          >
            {t("test.title")}
          </Button>
        }
      />
      <AdminSheet
        open={isTesting}
        onClose={() => setIsTesting(false)}
        title={t("test.title")}
        description={t("test.description")}
      >
        <SafetyTestForm />
      </AdminSheet>
    </>
  );
}
