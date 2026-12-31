"use client";

import * as React from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import type { FieldErrors, FieldValues, Path, UseFormRegister } from "react-hook-form";
import { Eye, Info, MessageSquareWarning, Save } from "lucide-react";
import { PrimaryButton } from "@/components/buttons/primary-button";
import { SecondaryButton } from "@/components/buttons/secondary-button";
import { TextInput } from "@/components/inputs/text-input";
import { TextAreaInput } from "@/components/inputs/text-area-input";
import { SegmentedControl } from "@/components/inputs/segmented-control";
import { AdminActionBar, AdminScreen } from "./admin-screen";
import { ContentPreview } from "./content-preview";
import { StatusBadge } from "./status-badge";
import { WorkflowActions } from "./workflow-actions";
import { useAdminSession } from "@/lib/admin/use-admin-session";
import { canEditContent, canPerform, isOwnWork } from "@/lib/admin/workflow";
import type { ContentStatus, ReviewMeta, WorkflowAction } from "@/lib/admin/types";
import type { StaffRole } from "@/lib/auth/roles";

export type ContentLanguage = "ar" | "en";

export interface LanguageFieldConfig {
  /** Form field name without the language suffix, e.g. "name" → nameAr / nameEn. */
  name: string;
  label: string;
  helperText?: string;
  multiline?: boolean;
  rows?: number;
}

export type EditorRecord = ReviewMeta & { approvalStatus: ContentStatus; version: string };

export interface ContentEditorProps<TValues extends FieldValues> {
  title: string;
  subtitle?: string;
  fallbackHref: string;
  role: StaffRole;
  /** Undefined while creating a new item. */
  record?: EditorRecord;
  register: UseFormRegister<TValues>;
  errors: FieldErrors<TValues>;
  isDirty: boolean;
  isSaving: boolean;
  onSave: () => void;
  /** Fields that are not language-specific (slug, links, numbers). */
  details: React.ReactNode;
  languageFields: LanguageFieldConfig[];
  onTransition: (action: WorkflowAction, note: string) => Promise<unknown>;
  isTransitionPending: boolean;
  renderPreview: (locale: ContentLanguage, close: () => void) => React.ReactNode;
}

const LANGUAGE_SUFFIX: Record<ContentLanguage, "Ar" | "En"> = { ar: "Ar", en: "En" };

/** Shared bilingual editor for services and articles (plan WS2.6–2.9). */
export function ContentEditor<TValues extends FieldValues>({
  title,
  subtitle,
  fallbackHref,
  role,
  record,
  register,
  errors,
  isDirty,
  isSaving,
  onSave,
  details,
  languageFields,
  onTransition,
  isTransitionPending,
  renderPreview,
}: ContentEditorProps<TValues>) {
  const t = useTranslations("admin");
  const format = useFormatter();
  const adminLocale = useLocale() as ContentLanguage;
  const [language, setLanguage] = React.useState<ContentLanguage>(adminLocale);
  const [isPreviewOpen, setIsPreviewOpen] = React.useState(false);
  const closePreview = React.useCallback(() => setIsPreviewOpen(false), []);

  const { userId } = useAdminSession();

  const status = record?.approvalStatus ?? "draft";
  const isEditable = canEditContent(role, status);
  const readOnlyMessage = isEditable
    ? null
    : status === "draft" || status === "approved"
      ? t("editor.readOnly.noPermission")
      : t(`editor.readOnly.${status}`);
  // Edits to a live item stay hidden until approved, which isn't obvious from its status.
  const liveMessage = !record?.isLive
    ? null
    : status !== "approved"
      ? t("editor.live.pendingChanges")
      : isEditable
        ? t("editor.live.published")
        : null;
  const ownWork = Boolean(record && isOwnWork(record, userId));
  const ownWorkMessage =
    ownWork && record && canPerform(role, record, "approve") ? t("editor.ownWork") : null;
  const notices = [readOnlyMessage, ownWorkMessage, liveMessage].filter((message) => message !== null);

  const hasLanguageErrors = (lang: ContentLanguage) =>
    languageFields.some((field) => Boolean(errors[`${field.name}${LANGUAGE_SUFFIX[lang]}`]));

  const formatDate = (value: string) =>
    format.dateTime(new Date(value), { dateStyle: "medium", timeStyle: "short" });

  return (
    <>
      <AdminScreen
        header={{
          title,
          subtitle,
          showBack: true,
          fallbackHref,
          rightAction: record ? <StatusBadge status={status} /> : undefined,
        }}
        actionBar={
          <AdminActionBar>
            {record && isDirty && (
              <p className="text-[11px] text-amber-200 text-center">{t("editor.unsaved")}</p>
            )}
            <div className="flex gap-2.5">
              <SecondaryButton
                type="button"
                className="flex-1 min-w-0"
                leftIcon={<Eye className="w-4 h-4" />}
                onClick={() => setIsPreviewOpen(true)}
              >
                {t("editor.preview")}
              </SecondaryButton>
              {isEditable && (
                <PrimaryButton
                  type="button"
                  className="flex-1 min-w-0"
                  leftIcon={<Save className="w-4 h-4" />}
                  isLoading={isSaving}
                  disabled={Boolean(record) && !isDirty}
                  onClick={onSave}
                >
                  {record ? t("editor.save") : t("editor.create")}
                </PrimaryButton>
              )}
            </div>
            {record && (
              <WorkflowActions
                role={role}
                state={record}
                onAction={onTransition}
                isPending={isTransitionPending}
                disabled={isDirty}
                isOwnWork={ownWork}
              />
            )}
          </AdminActionBar>
        }
        className="pb-24"
      >
        {notices.map((message) => (
          <div
            key={message}
            className="rounded-lg border border-brand-border bg-brand-card p-3 flex items-start gap-2.5"
          >
            <Info className="w-4 h-4 text-brand-teal flex-shrink-0 mt-0.5" />
            <p className="text-xs leading-relaxed text-slate-300">{message}</p>
          </div>
        ))}

        {record?.reviewNote && status === "draft" && (
          <div className="rounded-lg border border-amber-400/25 bg-amber-400/10 p-3 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-bold text-amber-200">
              <MessageSquareWarning className="w-4 h-4" />
              {t("editor.reviewNote")}
            </div>
            <p dir="auto" className="text-xs leading-relaxed text-amber-100/80 select-text">
              {record.reviewNote}
            </p>
            {record.reviewedAt && (
              <p className="text-[11px] text-amber-100/50">
                {t("editor.reviewedBy", { date: formatDate(record.reviewedAt) })}
              </p>
            )}
          </div>
        )}

        {record && (
          <dl className="grid grid-cols-2 gap-2.5">
            <MetaItem label={t("editor.meta.version")} value={record.version} />
            <MetaItem label={t("editor.meta.updated")} value={formatDate(record.updatedAt)} />
            {record.publishedAt && (
              <MetaItem label={t("editor.meta.published")} value={formatDate(record.publishedAt)} />
            )}
          </dl>
        )}

        <fieldset disabled={!isEditable} className="space-y-4 min-w-0">
          <section className="rounded-lg bg-brand-card border border-brand-border p-4 space-y-4">
            <h2 className="text-sm font-bold text-white">{t("editor.details")}</h2>
            {details}
          </section>

          <section className="space-y-3">
            <SegmentedControl<ContentLanguage>
              ariaLabel={t("editor.language")}
              value={language}
              onChange={setLanguage}
              options={[
                { value: "ar", label: t("editor.arabic"), hasAlert: hasLanguageErrors("ar") },
                { value: "en", label: t("editor.english"), hasAlert: hasLanguageErrors("en") },
              ]}
            />
            <div
              key={language}
              dir={language === "ar" ? "rtl" : "ltr"}
              lang={language}
              className={`rounded-lg bg-brand-card border border-brand-border p-4 space-y-4 ${
                language === "ar" ? "font-cairo" : "font-jakarta"
              }`}
            >
              {languageFields.map((field) => {
                const name = `${field.name}${LANGUAGE_SUFFIX[language]}` as Path<TValues>;
                const error = errors[name]?.message as string | undefined;
                return field.multiline ? (
                  <TextAreaInput
                    key={name}
                    label={field.label}
                    helperText={field.helperText}
                    error={error}
                    rows={field.rows ?? 4}
                    {...register(name)}
                  />
                ) : (
                  <TextInput
                    key={name}
                    label={field.label}
                    helperText={field.helperText}
                    error={error}
                    {...register(name)}
                  />
                );
              })}
            </div>
          </section>
        </fieldset>
      </AdminScreen>

      {isPreviewOpen && (
        <ContentPreview onClose={closePreview}>
          {(locale) => renderPreview(locale, closePreview)}
        </ContentPreview>
      )}
    </>
  );
}

function MetaItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg bg-brand-card border border-brand-border px-3 py-2.5 min-w-0">
      <dt className="text-[11px] font-semibold text-slate-400">{label}</dt>
      <dd className="text-xs font-semibold text-white mt-0.5 truncate">{value}</dd>
    </div>
  );
}
