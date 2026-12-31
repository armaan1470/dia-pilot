"use client";

import * as React from "react";
import { useFormatter, useTranslations } from "next-intl";
import { History } from "lucide-react";
import { paginate } from "@/lib/admin/list-tools";
import type { StaffEvent } from "@/lib/admin/types";
import { PagedList } from "./list-panel";
import { StateMessage } from "./state-message";

export interface StaffHistoryProps {
  events: StaffEvent[];
  page: number;
  onPageChange: (page: number) => void;
}

export const StaffHistory: React.FC<StaffHistoryProps> = ({ events, page, onPageChange }) => {
  const t = useTranslations("admin");
  const format = useFormatter();

  if (events.length === 0) {
    return (
      <StateMessage
        icon={History}
        title={t("staff.history.empty")}
        description={t("staff.history.emptyHint")}
      />
    );
  }

  const roleName = (role: StaffEvent["newRole"]) =>
    role ? t(`roles.${role}`) : t("staff.history.unknown");

  return (
    <PagedList
      page={paginate(events, page)}
      onPageChange={onPageChange}
      getKey={(event) => event.id}
      renderItem={(event) => (
        <div className="px-4 py-3 space-y-0.5">
          <p className="text-sm leading-relaxed text-white">
            {t(`staff.history.${event.action}`, {
              name: event.staffName ?? t("staff.history.unknown"),
              role: roleName(event.newRole),
              oldRole: roleName(event.oldRole),
            })}
          </p>
          <p className="flex flex-wrap gap-x-3 text-xs text-slate-400">
            <span>
              {event.actorName
                ? t("staff.history.by", { name: event.actorName })
                : t("staff.history.database")}
            </span>
            <time dateTime={event.createdAt}>
              {format.dateTime(new Date(event.createdAt), { dateStyle: "medium", timeStyle: "short" })}
            </time>
          </p>
        </div>
      )}
    />
  );
};
