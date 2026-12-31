"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { AdminSheet } from "@/components/admin/admin-sheet";
import { ContentListScreen } from "@/components/admin/content-list-screen";
import { HeaderButton } from "@/components/admin/header-button";
import { SafetyTestForm } from "@/components/admin/safety-test-form";

export default function AdminSafetyRulesScreen() {
  const t = useTranslations("admin.safety");
  const [isTesting, setIsTesting] = React.useState(false);

  return (
    <>
      <ContentListScreen
        kind="safety"
        footnote={t("builtInNote")}
        headerAction={<HeaderButton label={t("test.title")} onClick={() => setIsTesting(true)} />}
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
