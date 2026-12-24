"use client";

import * as React from "react";
import { ServiceEditor } from "@/components/admin/service-editor";
import { useAdminSession } from "@/lib/admin/use-admin-session";

export default function AdminServiceCreateScreen() {
  const { role } = useAdminSession();
  if (!role) return null;
  return <ServiceEditor role={role} />;
}
