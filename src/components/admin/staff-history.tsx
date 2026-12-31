"use client";

import * as React from "react";
import { useFormatter, useTranslations } from "next-intl";
import type { StaffEvent } from "@/lib/admin/types";

export const StaffHistory: React.FC<{ events: StaffEvent[] }> = ({ events }) => {
  const t = useTranslations("admin");
  const format = useFormatter();

  if (events.length === 0) {
    return <p className="text-xs text-slate-400">{t("staff.history.empty")}</p>;
  }

  const roleName = (role: StaffEvent["newRole"]) =>
    role ? t(`roles.${role}`) : t("staff.history.unknown");

  return (
    <ol className="rounded-lg bg-brand-card border border-brand-border divide-y divide-brand-border">
      {events.map((event) => (
        <li key={event.id} className="p-3 space-y-0.5">
          <p className="text-xs leading-relaxed text-white">
            {t(`staff.history.${event.action}`, {
              name: event.staffName ?? t("staff.history.unknown"),
              role: roleName(event.newRole),
              oldRole: roleName(event.oldRole),
            })}
          </p>
          <p className="text-[11px] text-slate-400">
            {format.dateTime(new Date(event.createdAt), { dateStyle: "medium", timeStyle: "short" })}
            {" · "}
            {event.actorName
              ? t("staff.history.by", { name: event.actorName })
              : t("staff.history.database")}
          </p>
        </li>
      ))}
    </ol>
  );
};
