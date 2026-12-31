"use client";

import * as React from "react";
import { useFormatter, useLocale, useTranslations } from "next-intl";
import type {
  FieldErrors,
  FieldValues,
  Path,
  UseFormGetValues,
  UseFormRegister,
} from "react-hook-form";
import { Eye, MessageSquareWarning } from "lucide-react";
import { TextInput } from "@/components/inputs/text-input";
import { TextAreaInput } from "@/components/inputs/text-area-input";
import { SegmentedControl } from "@/components/inputs/segmented-control";
import { AdminScreen } from "./admin-screen";
import { ContentPreview } from "./content-preview";
import { HeaderButton } from "./header-button";
import { EditorActions } from "./editor-actions";
import { StatusLabel } from "./status-badge";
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
  fallbackHref: string;
  role: StaffRole;
  /** Undefined while creating a new item. */
  record?: EditorRecord;
  register: UseFormRegister<TValues>;
  getValues: UseFormGetValues<TValues>;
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

/**
 * Shared bilingual editor for services, articles and safety rules (plan WS2.6–2.9). People who
 * can't edit the item see its text laid out for reading instead of a locked form.
 */
export function ContentEditor<TValues extends FieldValues>({
  title,
  fallbackHref,
  role,
  record,
  register,
  getValues,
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
  const ownWork = Boolean(record && isOwnWork(record, userId));
  const canReview = Boolean(record && canPerform(role, record, "approve"));
  const readOnlyMessage = isEditable || (canReview && !ownWork)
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
  const ownWorkMessage =
    ownWork && canReview ? t("editor.ownWork") : null;
  const notices = [readOnlyMessage, ownWorkMessage, liveMessage].filter((message) => message !== null);

  const hasLanguageErrors = (lang: ContentLanguage) =>
    languageFields.some((field) => Boolean(errors[`${field.name}${LANGUAGE_SUFFIX[lang]}`]));

  const otherLanguage: ContentLanguage = language === "ar" ? "en" : "ar";
  const hasHiddenErrors = hasLanguageErrors(otherLanguage);

  const formatDate = (value: string) =>
    format.dateTime(new Date(value), { dateStyle: "medium", timeStyle: "short" });

  // First for a new item, because it needs them; later they rarely change.
  const detailsSection = (
    <section className="rounded-lg bg-brand-card border border-brand-border p-4 space-y-4">
      <h2 className="text-sm font-bold text-white">{t("editor.details")}</h2>
      {details}
    </section>
  );

  return (
    <>
      <AdminScreen
        header={{
          title,
          backHref: fallbackHref,
          action: (
            <HeaderButton label={t("editor.preview")} icon={Eye} onClick={() => setIsPreviewOpen(true)} />
          ),
        }}
        actionBar={
          <EditorActions
            role={role}
            state={record}
            isOwnWork={ownWork}
            isDirty={isDirty}
            isSaving={isSaving}
            onSave={onSave}
            onAction={onTransition}
            isActionPending={isTransitionPending}
            warning={
              hasHiddenErrors && (
                <button
                  type="button"
                  onClick={() => setLanguage(otherLanguage)}
                  className="w-full min-h-8 text-sm font-semibold text-rose-300 underline underline-offset-4 cursor-pointer"
                >
                  {t(`editor.fix.${otherLanguage}`)}
                </button>
              )
            }
          />
        }
      >
        {record && (
          <section className="space-y-2">
            <div className="flex items-center justify-between gap-3 text-sm">
              <StatusLabel status={status} />
              <span className="text-slate-400">{t("editor.version", { version: record.version })}</span>
            </div>
            {notices.map((message) => (
              <p key={message} className="text-sm leading-relaxed text-slate-300">
                {message}
              </p>
            ))}
            <p className="text-xs leading-relaxed text-slate-400">
              {t("editor.updated", { date: formatDate(record.updatedAt) })}
              {record.publishedAt && (
                <span className="block">
                  {t("editor.published", { date: formatDate(record.publishedAt) })}
                </span>
              )}
            </p>
          </section>
        )}

        {record?.reviewNote && status === "draft" && (
          <div className="rounded-lg border border-amber-400/25 bg-amber-400/10 p-4 space-y-1">
            <div className="flex items-center gap-1.5 text-sm font-bold text-amber-200">
              <MessageSquareWarning aria-hidden className="w-4 h-4" />
              {t("editor.reviewNote")}
            </div>
            <p dir="auto" className="text-sm leading-relaxed text-amber-100 select-text">
              {record.reviewNote}
            </p>
            {record.reviewedAt && (
              <p className="text-xs text-amber-100/70">
                {t("editor.reviewedBy", { date: formatDate(record.reviewedAt) })}
              </p>
            )}
          </div>
        )}

        <fieldset disabled={!isEditable} className="space-y-4 min-w-0">
          {!record && detailsSection}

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
                if (!isEditable) {
                  return <ReadOnlyField key={name} label={field.label} value={getValues(name)} />;
                }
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

          {record && detailsSection}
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

function ReadOnlyField({ label, value }: { label: string; value: string }) {
  const t = useTranslations("admin.editor");
  return (
    <div className="space-y-1">
      <p className="text-xs font-semibold text-slate-400">{label}</p>
      {value.trim() ? (
        <p dir="auto" className="text-sm leading-relaxed text-white whitespace-pre-line select-text">
          {value}
        </p>
      ) : (
        <p className="text-sm text-amber-200">{t("missing")}</p>
      )}
    </div>
  );
}
