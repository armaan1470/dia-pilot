"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { CloudOff, Loader2, RotateCcw, type LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "@/i18n/routing";
import { useAdminErrorMessage } from "@/hooks/use-admin-error-message";
import { cn } from "@/lib/utils";

const ACTION_CLASS =
  "h-11 px-5 rounded-lg bg-brand-card-light hover:bg-brand-card-hover border border-brand-border text-sm font-semibold text-white inline-flex items-center justify-center gap-2 cursor-pointer outline-none focus-visible:ring-2 focus-visible:ring-brand-teal";

type StateAction = { label: string; icon?: LucideIcon } & (
  | { href: string }
  | { onClick: () => void }
);

export interface StateMessageProps {
  icon: LucideIcon;
  tone?: "neutral" | "good" | "error";
  title: string;
  description?: string;
  action?: StateAction;
}

const TONES = {
  neutral: "bg-brand-card-light text-slate-300",
  good: "bg-emerald-400/15 text-emerald-300",
  error: "bg-rose-400/15 text-rose-300",
};

/** Takes the place of content that is empty or couldn't be loaded, and says what to do next. */
export const StateMessage: React.FC<StateMessageProps> = ({
  icon: Icon,
  tone = "neutral",
  title,
  description,
  action,
}) => (
  <div
    role={tone === "error" ? "alert" : undefined}
    className="rounded-lg bg-brand-card border border-brand-border px-6 py-8 flex flex-col items-center text-center gap-4"
  >
    <span aria-hidden className={cn("w-12 h-12 rounded-full flex items-center justify-center", TONES[tone])}>
      <Icon className="w-6 h-6" />
    </span>
    <div className="space-y-1 max-w-72">
      <p className="text-base font-bold text-white break-words">{title}</p>
      {description && <p className="text-sm leading-relaxed text-slate-400">{description}</p>}
    </div>
    {action && <ActionButton {...action} />}
  </div>
);

function ActionButton({ label, icon: Icon, ...target }: StateAction) {
  const content = (
    <>
      {Icon && <Icon aria-hidden className="w-4 h-4" />}
      {label}
    </>
  );
  return "href" in target ? (
    <Link href={target.href} className={ACTION_CLASS}>
      {content}
    </Link>
  ) : (
    <Button type="button" onClick={target.onClick} className={ACTION_CLASS}>
      {content}
    </Button>
  );
}

export const LoadError: React.FC<{ error: unknown; onRetry: () => void }> = ({ error, onRetry }) => {
  const t = useTranslations("admin.states");
  const errorMessage = useAdminErrorMessage();
  return (
    <StateMessage
      icon={CloudOff}
      tone="error"
      title={t("loadError")}
      description={errorMessage(error)}
      action={{ label: t("retry"), icon: RotateCcw, onClick: onRetry }}
    />
  );
};

/** The same for one row or line, where a full message would be out of proportion. */
export const InlineLoadError: React.FC<{
  message?: string;
  onRetry: () => void;
  isRetrying?: boolean;
  className?: string;
}> = ({ message, onRetry, isRetrying = false, className }) => {
  const t = useTranslations("admin.states");
  return (
    <div role="alert" className={cn("flex items-center gap-3 text-xs text-rose-200", className)}>
      <CloudOff aria-hidden className="w-4 h-4 flex-shrink-0" />
      <span className="flex-1 min-w-0">{message ?? t("loadError")}</span>
      <button
        type="button"
        onClick={onRetry}
        disabled={isRetrying}
        className="h-9 -my-2 px-2 -me-2 rounded-md flex items-center gap-1.5 font-semibold text-white cursor-pointer disabled:cursor-default outline-none focus-visible:ring-2 focus-visible:ring-brand-teal"
      >
        {isRetrying && <Loader2 aria-hidden className="w-3.5 h-3.5 animate-spin" />}
        {t("retry")}
      </button>
    </div>
  );
};
