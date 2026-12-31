"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "@/i18n/routing";
import { TextInput } from "@/components/inputs/text-input";
import { ServiceDetailView } from "@/components/content/service-detail-view";
import { showToast } from "@/components/feedback/app-toaster";
import { ContentEditor, type LanguageFieldConfig } from "./content-editor";
import { useSaveService, useServiceTransition } from "@/hooks/queries/use-admin";
import { useAdminErrorMessage } from "@/hooks/use-admin-error-message";
import { ApiError, type ServiceRecord } from "@/lib/api/services";
import type { AdminService, ServiceInput, WorkflowAction } from "@/lib/admin/types";
import type { StaffRole } from "@/lib/auth/roles";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

function useServiceSchema() {
  const t = useTranslations("admin.validation");
  const required = z.string().trim().min(1, { message: t("required") });
  const optional = z.string().trim();
  return z.object({
    slug: z.string().trim().regex(SLUG_PATTERN, { message: t("slug") }),
    bookingUrl: z
      .string()
      .trim()
      .refine((value) => !value || /^https:\/\/\S+$/i.test(value), { message: t("url") }),
    nameAr: required,
    nameEn: required,
    descriptionAr: required,
    descriptionEn: required,
    targetAudienceAr: optional,
    targetAudienceEn: optional,
    topicsAr: optional,
    topicsEn: optional,
    locationAr: optional,
    locationEn: optional,
    workingHoursAr: optional,
    workingHoursEn: optional,
    contactAr: optional,
    contactEn: optional,
    bookingInstructionsAr: optional,
    bookingInstructionsEn: optional,
  });
}

type ServiceFormValues = z.infer<ReturnType<typeof useServiceSchema>>;

const toLines = (value: string) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

const orNull = (value: string) => value.trim() || null;

function toFormValues(service?: AdminService): ServiceFormValues {
  return {
    slug: service?.slug ?? "",
    bookingUrl: service?.bookingUrl ?? "",
    nameAr: service?.nameAr ?? "",
    nameEn: service?.nameEn ?? "",
    descriptionAr: service?.descriptionAr ?? "",
    descriptionEn: service?.descriptionEn ?? "",
    targetAudienceAr: service?.targetAudienceAr ?? "",
    targetAudienceEn: service?.targetAudienceEn ?? "",
    topicsAr: service?.topicsAr.join("\n") ?? "",
    topicsEn: service?.topicsEn.join("\n") ?? "",
    locationAr: service?.locationAr ?? "",
    locationEn: service?.locationEn ?? "",
    workingHoursAr: service?.workingHoursAr ?? "",
    workingHoursEn: service?.workingHoursEn ?? "",
    contactAr: service?.contactAr ?? "",
    contactEn: service?.contactEn ?? "",
    bookingInstructionsAr: service?.bookingInstructionsAr ?? "",
    bookingInstructionsEn: service?.bookingInstructionsEn ?? "",
  };
}

function toServiceInput(values: ServiceFormValues): ServiceInput {
  return {
    slug: values.slug.trim(),
    bookingUrl: orNull(values.bookingUrl),
    nameAr: values.nameAr.trim(),
    nameEn: values.nameEn.trim(),
    descriptionAr: values.descriptionAr.trim(),
    descriptionEn: values.descriptionEn.trim(),
    targetAudienceAr: orNull(values.targetAudienceAr),
    targetAudienceEn: orNull(values.targetAudienceEn),
    topicsAr: toLines(values.topicsAr),
    topicsEn: toLines(values.topicsEn),
    locationAr: orNull(values.locationAr),
    locationEn: orNull(values.locationEn),
    workingHoursAr: orNull(values.workingHoursAr),
    workingHoursEn: orNull(values.workingHoursEn),
    contactAr: orNull(values.contactAr),
    contactEn: orNull(values.contactEn),
    bookingInstructionsAr: orNull(values.bookingInstructionsAr),
    bookingInstructionsEn: orNull(values.bookingInstructionsEn),
  };
}

export interface ServiceEditorProps {
  role: StaffRole;
  service?: AdminService;
}

export function ServiceEditor({ role, service }: ServiceEditorProps) {
  const t = useTranslations("admin");
  const isRtl = useLocale() === "ar";
  const router = useRouter();
  const errorMessage = useAdminErrorMessage();
  const schema = useServiceSchema();
  const save = useSaveService();
  const transition = useServiceTransition();

  const form = useForm<ServiceFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(service),
  });
  const { register, handleSubmit, formState, reset, setError, getValues } = form;

  // Patients may already have links to a published item.
  const isSlugLocked = Boolean(service?.publishedAt);

  const handleSave = handleSubmit(async (values) => {
    try {
      const saved = await save.mutateAsync({ id: service?.id, input: toServiceInput(values) });
      reset(toFormValues(saved));
      showToast(service ? t("editor.saved") : t("editor.created"));
      if (!service) router.replace(`/admin/services/${saved.id}`);
    } catch (error) {
      if (error instanceof ApiError && error.message === "slug_taken") {
        setError("slug", { message: errorMessage(error) });
      }
      showToast(errorMessage(error), "error");
    }
  });

  const handleTransition = async (action: WorkflowAction, note: string) => {
    if (!service) return;
    try {
      await transition.mutateAsync({ id: service.id, action, note });
      showToast(t(`done.${action}`));
    } catch (error) {
      showToast(errorMessage(error), "error");
      throw error;
    }
  };

  const languageFields: LanguageFieldConfig[] = [
    { name: "name", label: t("fields.name") },
    { name: "description", label: t("fields.description"), multiline: true, rows: 5 },
    { name: "targetAudience", label: t("fields.targetAudience"), multiline: true, rows: 2 },
    { name: "topics", label: t("fields.topics"), helperText: t("fields.topicsHelp"), multiline: true, rows: 5 },
    { name: "location", label: t("fields.location") },
    { name: "workingHours", label: t("fields.workingHours") },
    { name: "contact", label: t("fields.contact") },
    { name: "bookingInstructions", label: t("fields.bookingInstructions"), multiline: true, rows: 3 },
  ];

  return (
    <ContentEditor<ServiceFormValues>
      title={service ? (isRtl ? service.nameAr : service.nameEn) : t("editor.newService")}
      fallbackHref="/admin/services"
      role={role}
      record={service}
      register={register}
      getValues={getValues}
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
            helperText={t(isSlugLocked ? "fields.slugLocked" : "fields.slugHelp")}
            readOnly={isSlugLocked}
            error={formState.errors.slug?.message}
            dir="ltr"
            autoCapitalize="none"
            spellCheck={false}
            {...register("slug")}
          />
          <TextInput
            label={t("fields.bookingUrl")}
            error={formState.errors.bookingUrl?.message}
            type="url"
            dir="ltr"
            placeholder="https://"
            {...register("bookingUrl")}
          />
        </>
      }
      renderPreview={(_locale, close) => {
        const preview: ServiceRecord = {
          ...toServiceInput(getValues()),
          id: service?.id ?? "preview",
          // Patients only ever see approved content, so preview it as published.
          approvalStatus: "approved",
          version: service?.version ?? "1.0",
        };
        return <ServiceDetailView service={preview} onBack={close} isPreview />;
      }}
    />
  );
}
