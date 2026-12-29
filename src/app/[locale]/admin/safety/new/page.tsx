"use client";

import * as React from "react";
import { SafetyRuleEditor } from "@/components/admin/safety-rule-editor";
import { useAdminSession } from "@/lib/admin/use-admin-session";

export default function AdminSafetyRuleCreateScreen() {
  const { role } = useAdminSession();
  if (!role) return null;
  return <SafetyRuleEditor role={role} />;
}
