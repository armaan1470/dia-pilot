"use client";

import * as React from "react";
import { useParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { ServiceEditor } from "@/components/admin/service-editor";
import { EditorRouteState } from "@/components/admin/editor-route-state";
import { useAdminService } from "@/hooks/queries/use-admin";
import { useAdminSession } from "@/lib/admin/use-admin-session";

export default function AdminServiceEditScreen() {
  const t = useTranslations("admin.editor");
  const { id } = useParams<{ id: string }>();
  const { role } = useAdminSession();
  const service = useAdminService(id);

  if (!role) return null;
  if (!service.data) {
    return (
      <EditorRouteState
        title={t("editService")}
        fallbackHref="/admin/services"
        isLoading={service.isLoading}
        error={service.error}
      />
    );
  }

  return <ServiceEditor key={service.data.id} role={role} service={service.data} />;
}
