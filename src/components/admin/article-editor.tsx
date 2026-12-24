"use client";

import * as React from "react";
import { useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "@/i18n/routing";
import { TextInput } from "@/components/inputs/text-input";
import { ArticleDetailView } from "@/components/content/article-detail-view";
import { showToast } from "@/components/feedback/app-toaster";
import { ContentEditor, type LanguageFieldConfig } from "./content-editor";
import { useArticleTransition, useSaveArticle } from "@/hooks/queries/use-admin";
import { useAdminErrorMessage } from "@/hooks/use-admin-error-message";
import { ApiError } from "@/lib/api/services";
import type { AdminArticle, ArticleInput, WorkflowAction } from "@/lib/admin/types";
import type { StaffRole } from "@/lib/auth/roles";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function useArticleSchema() {
  const t = useTranslations("admin.validation");
  const required = z.string().trim().min(1, { message: t("required") });
  return z.object({
    slug: z.string().trim().regex(SLUG_PATTERN, { message: t("slug") }),
    readTimeMinutes: z
      .string()
      .trim()
      .refine((value) => /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 60, {
        message: t("readTime"),
      }),
    titleAr: required,
    titleEn: required,
    categoryAr: required,
    categoryEn: required,
    summaryAr: required,
    summaryEn: required,
    bodyAr: required,
    bodyEn: required,
  });
}

type ArticleFormValues = z.infer<ReturnType<typeof useArticleSchema>>;

function toFormValues(article?: AdminArticle): ArticleFormValues {
  return {
    slug: article?.slug ?? "",
    readTimeMinutes: article ? String(article.readTimeMinutes) : "5",
    titleAr: article?.titleAr ?? "",
    titleEn: article?.titleEn ?? "",
    categoryAr: article?.categoryAr ?? "",
    categoryEn: article?.categoryEn ?? "",
    summaryAr: article?.summaryAr ?? "",
    summaryEn: article?.summaryEn ?? "",
    bodyAr: article?.bodyAr ?? "",
    bodyEn: article?.bodyEn ?? "",
  };
}

function toArticleInput(values: ArticleFormValues): ArticleInput {
  return {
    slug: values.slug.trim(),
    readTimeMinutes: Number(values.readTimeMinutes) || 1,
    titleAr: values.titleAr.trim(),
    titleEn: values.titleEn.trim(),
    categoryAr: values.categoryAr.trim(),
    categoryEn: values.categoryEn.trim(),
    summaryAr: values.summaryAr.trim(),
    summaryEn: values.summaryEn.trim(),
    bodyAr: values.bodyAr.trim(),
    bodyEn: values.bodyEn.trim(),
  };
}

export interface ArticleEditorProps {
  role: StaffRole;
  article?: AdminArticle;
}

export function ArticleEditor({ role, article }: ArticleEditorProps) {
  const t = useTranslations("admin");
  const router = useRouter();
  const errorMessage = useAdminErrorMessage();
  const schema = useArticleSchema();
  const save = useSaveArticle();
  const transition = useArticleTransition();

  const form = useForm<ArticleFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(article),
  });
  const { register, handleSubmit, formState, reset, setError, getValues } = form;

  const handleSave = handleSubmit(async (values) => {
    try {
      const saved = await save.mutateAsync({ id: article?.id, input: toArticleInput(values) });
      reset(toFormValues(saved));
      showToast(article ? t("editor.saved") : t("editor.created"));
      if (!article) router.replace(`/admin/articles/${saved.id}`);
    } catch (error) {
      if (error instanceof ApiError && error.message === "slug_taken") {
        setError("slug", { message: errorMessage(error) });
      }
      showToast(errorMessage(error), "error");
    }
  });

  const handleTransition = async (action: WorkflowAction, note: string) => {
    if (!article) return;
    try {
      await transition.mutateAsync({ id: article.id, action, note });
      showToast(t(`done.${action}`));
    } catch (error) {
      showToast(errorMessage(error), "error");
      throw error;
    }
  };

  const languageFields: LanguageFieldConfig[] = [
    { name: "title", label: t("fields.title") },
    { name: "category", label: t("fields.category") },
    { name: "summary", label: t("fields.summary"), multiline: true, rows: 3 },
    { name: "body", label: t("fields.body"), multiline: true, rows: 10 },
  ];

  return (
    <ContentEditor<ArticleFormValues>
      title={article ? t("editor.editArticle") : t("editor.newArticle")}
      subtitle={article?.slug}
      fallbackHref="/admin/articles"
      role={role}
      record={article}
      register={register}
      errors={formState.errors}
      isDirty={formState.isDirty}
      isSaving={save.isPending}
      onSave={handleSave}
      languageFields={languageFields}
      onTransition={handleTransition}
      isTransitionPending={transition.isPending}
      details={
        <>
          <TextInput
            label={t("fields.slug")}
            helperText={t("fields.slugHelp")}
            error={formState.errors.slug?.message}
            dir="ltr"
            autoCapitalize="none"
            spellCheck={false}
            {...register("slug")}
          />
          <TextInput
            label={t("fields.readTime")}
            error={formState.errors.readTimeMinutes?.message}
            inputMode="numeric"
            dir="ltr"
            {...register("readTimeMinutes")}
          />
        </>
      }
      renderPreview={(_locale, close) => (
        <ArticlePreview input={toArticleInput(getValues())} onBack={close} />
      )}
    />
  );
}

/** Rendered inside the preview locale's i18n context, so the read time uses that language. */
function ArticlePreview({ input, onBack }: { input: ArticleInput; onBack: () => void }) {
  const t = useTranslations("admin.preview");
  const readTime = t("readTime", { minutes: input.readTimeMinutes });
  return (
    <ArticleDetailView
      isPreview
      onBack={onBack}
      article={{
        id: input.slug,
        title_ar: input.titleAr,
        title_en: input.titleEn,
        category_ar: input.categoryAr,
        category_en: input.categoryEn,
        readTime_ar: readTime,
        readTime_en: readTime,
        summary_ar: input.summaryAr,
        summary_en: input.summaryEn,
        content_ar: input.bodyAr,
        content_en: input.bodyEn,
      }}
    />
  );
}
