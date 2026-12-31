"use client";

import * as React from "react";
import { useLocale, useTranslations } from "next-intl";
import { useController, useForm, type Control } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useRouter } from "@/i18n/routing";
import { ChatBubbleAI } from "@/components/chat/chat-bubble-ai";
import { ChatBubbleUser } from "@/components/chat/chat-bubble-user";
import { SegmentedControl } from "@/components/inputs/segmented-control";
import { TextInput } from "@/components/inputs/text-input";
import { showToast } from "@/components/feedback/app-toaster";
import { ContentEditor, type LanguageFieldConfig } from "./content-editor";
import { useSafetyRuleTransition, useSaveSafetyRule } from "@/hooks/queries/use-admin";
import { useAdminErrorMessage } from "@/hooks/use-admin-error-message";
import { ApiError } from "@/lib/api/services";
import {
  INTENTS,
  RISK_LEVELS,
  RULE_ACTIONS,
  type RiskLevel,
  type RuleAction,
  type SafetyRule,
  type SafetyRuleInput,
} from "@/lib/admin/safety";
import type { WorkflowAction } from "@/lib/admin/types";
import type { StaffRole } from "@/lib/auth/roles";
import { cn } from "@/lib/utils";

const SLUG_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

const toLines = (value: string) =>
  value
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean);

/** A shorter phrase would match almost any message; the backend rejects it too. */
const isUsablePhrase = (phrase: string) => (phrase.match(/[\p{L}\p{N}]/gu)?.length ?? 0) >= 3;

function useRuleSchema() {
  const t = useTranslations("admin.validation");
  const required = z.string().trim().min(1, { message: t("required") });
  const phrases = z
    .string()
    .refine((value) => toLines(value).every(isUsablePhrase), { message: t("phrase") });
  return z
    .object({
      slug: z.string().trim().regex(SLUG_PATTERN, { message: t("slug") }),
      riskLevel: z.enum(RISK_LEVELS),
      action: z.enum(RULE_ACTIONS),
      intents: z.array(z.enum(INTENTS)),
      nameAr: required,
      nameEn: required,
      phrasesAr: phrases,
      phrasesEn: phrases,
      responseAr: required,
      responseEn: required,
    })
    .refine((rule) => rule.intents.length > 0 || toLines(rule.phrasesAr + "\n" + rule.phrasesEn).length > 0, {
      message: t("trigger"),
      path: ["intents"],
    });
}

type RuleFormValues = z.infer<ReturnType<typeof useRuleSchema>>;

function toFormValues(rule?: SafetyRule): RuleFormValues {
  return {
    slug: rule?.slug ?? "",
    riskLevel: rule?.riskLevel ?? "medium",
    action: rule?.action ?? "append",
    intents: rule?.intents ?? [],
    nameAr: rule?.nameAr ?? "",
    nameEn: rule?.nameEn ?? "",
    phrasesAr: rule?.phrasesAr.join("\n") ?? "",
    phrasesEn: rule?.phrasesEn.join("\n") ?? "",
    responseAr: rule?.responseAr ?? "",
    responseEn: rule?.responseEn ?? "",
  };
}

function toRuleInput(values: RuleFormValues): SafetyRuleInput {
  return {
    ...values,
    slug: values.slug.trim(),
    nameAr: values.nameAr.trim(),
    nameEn: values.nameEn.trim(),
    phrasesAr: toLines(values.phrasesAr),
    phrasesEn: toLines(values.phrasesEn),
    responseAr: values.responseAr.trim(),
    responseEn: values.responseEn.trim(),
  };
}

export interface SafetyRuleEditorProps {
  role: StaffRole;
  rule?: SafetyRule;
}

export function SafetyRuleEditor({ role, rule }: SafetyRuleEditorProps) {
  const t = useTranslations("admin");
  const isRtl = useLocale() === "ar";
  const router = useRouter();
  const errorMessage = useAdminErrorMessage();
  const schema = useRuleSchema();
  const save = useSaveSafetyRule();
  const transition = useSafetyRuleTransition();

  const form = useForm<RuleFormValues>({
    resolver: zodResolver(schema),
    defaultValues: toFormValues(rule),
  });
  const { register, control, handleSubmit, formState, reset, setError, getValues } = form;
  const isSlugLocked = Boolean(rule?.publishedAt);

  const handleSave = handleSubmit(async (values) => {
    try {
      const saved = await save.mutateAsync({ id: rule?.id, input: toRuleInput(values) });
      reset(toFormValues(saved));
      showToast(rule ? t("editor.saved") : t("editor.created"));
      if (!rule) router.replace(`/admin/safety/${saved.id}`);
    } catch (error) {
      if (error instanceof ApiError && error.message === "slug_taken") {
        setError("slug", { message: errorMessage(error) });
      }
      showToast(errorMessage(error), "error");
    }
  });

  const handleTransition = async (action: WorkflowAction, note: string) => {
    if (!rule) return;
    try {
      await transition.mutateAsync({ id: rule.id, action, note });
      showToast(t(`done.${action}`));
    } catch (error) {
      showToast(errorMessage(error), "error");
      throw error;
    }
  };

  const languageFields: LanguageFieldConfig[] = [
    { name: "name", label: t("fields.name") },
    { name: "phrases", label: t("fields.phrases"), helperText: t("fields.phrasesHelp"), multiline: true, rows: 6 },
    { name: "response", label: t("fields.response"), multiline: true, rows: 6 },
  ];

  return (
    <ContentEditor<RuleFormValues>
      title={rule ? (isRtl ? rule.nameAr : rule.nameEn) : t("editor.newSafetyRule")}
      fallbackHref="/admin/safety"
      role={role}
      record={rule}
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
            helperText={t(isSlugLocked ? "fields.slugLocked" : "fields.ruleSlugHelp")}
            readOnly={isSlugLocked}
            error={formState.errors.slug?.message}
            dir="ltr"
            autoCapitalize="none"
            spellCheck={false}
            {...register("slug")}
          />
          <RiskAndActionFields control={control} />
          <IntentField control={control} />
        </>
      }
      renderPreview={(locale) => {
        const values = getValues();
        return <RulePreview values={values} isArabic={locale === "ar"} />;
      }}
    />
  );
}

function RiskAndActionFields({ control }: { control: Control<RuleFormValues> }) {
  const t = useTranslations("admin");
  const risk = useController({ control, name: "riskLevel" }).field;
  const action = useController({ control, name: "action" }).field;
  const isEmergency = risk.value === "emergency";

  return (
    <>
      <Field label={t("fields.riskLevel")}>
        <SegmentedControl<RiskLevel>
          ariaLabel={t("fields.riskLevel")}
          size="sm"
          // Sized by label, because "Emergency" is wider than an equal share on small phones.
          className="[&>button]:flex-auto"
          value={risk.value}
          onChange={(level) => {
            risk.onChange(level);
            // An emergency reply must not wait for the AI, so the backend requires this.
            if (level === "emergency") action.onChange("replace");
          }}
          options={RISK_LEVELS.map((level) => ({ value: level, label: t(`safety.risk.${level}`) }))}
        />
      </Field>
      <Field
        label={t("fields.ruleAction")}
        helperText={isEmergency ? t("fields.emergencyReplaces") : undefined}
      >
        <SegmentedControl<RuleAction>
          ariaLabel={t("fields.ruleAction")}
          size="sm"
          value={action.value}
          onChange={(value) => {
            if (!isEmergency) action.onChange(value);
          }}
          options={RULE_ACTIONS.map((value) => ({ value, label: t(`safety.action.${value}`) }))}
        />
      </Field>
    </>
  );
}

function IntentField({ control }: { control: Control<RuleFormValues> }) {
  const t = useTranslations("admin");
  const { field, fieldState } = useController({ control, name: "intents" });

  return (
    <Field
      label={t("fields.intents")}
      helperText={t("fields.intentsHelp")}
      error={fieldState.error?.message}
    >
      <div role="group" aria-label={t("fields.intents")} className="flex flex-wrap gap-2">
        {INTENTS.map((intent) => {
          const isSelected = field.value.includes(intent);
          return (
            <button
              key={intent}
              type="button"
              aria-pressed={isSelected}
              onClick={() =>
                // Keeps the fixed order, so undoing a change leaves the form unchanged.
                field.onChange(
                  INTENTS.filter((item) => (item === intent ? !isSelected : field.value.includes(item))),
                )
              }
              className={cn(
                "min-h-8 px-3 py-1 rounded-full text-xs font-semibold border transition-colors cursor-pointer disabled:cursor-default",
                isSelected
                  ? "bg-brand-teal/15 text-brand-teal border-brand-teal/50"
                  : "bg-brand-input text-slate-400 border-brand-border",
              )}
            >
              {t(`safety.intent.${intent}`)}
            </button>
          );
        })}
      </div>
    </Field>
  );
}

function Field({
  label,
  helperText,
  error,
  children,
}: {
  label: string;
  helperText?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <p className="text-xs font-semibold tracking-wider text-slate-400 uppercase px-1">{label}</p>
      {children}
      {error ? (
        <p role="alert" className="text-xs text-rose-400 font-medium px-1">{error}</p>
      ) : (
        helperText && <p className="text-xs text-slate-400 px-1">{helperText}</p>
      )}
    </div>
  );
}

/** Rendered in the preview's own language. */
function RulePreview({ values, isArabic }: { values: RuleFormValues; isArabic: boolean }) {
  const t = useTranslations("admin.safety");
  const response = (isArabic ? values.responseAr : values.responseEn).trim();
  const example = toLines(isArabic ? values.phrasesAr : values.phrasesEn)[0];
  const parts = values.action === "append" ? [t("previewAnswer"), response] : [response];

  return (
    <div className="px-5 py-6">
      <ChatBubbleUser message={example ?? t("previewMessage")} />
      <ChatBubbleAI message={parts.filter(Boolean).join("\n\n")} />
    </div>
  );
}
