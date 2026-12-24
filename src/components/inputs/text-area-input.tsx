"use client";

import * as React from "react";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface TextAreaInputProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  error?: string;
  helperText?: string;
}

export const TextAreaInput = React.forwardRef<HTMLTextAreaElement, TextAreaInputProps>(
  ({ className, label, error, helperText, id, ...props }, ref) => {
    const generatedId = React.useId();
    const inputId = id || generatedId;

    return (
      <div className="w-full flex flex-col gap-1.5">
        {label && (
          <Label
            htmlFor={inputId}
            className="text-xs font-semibold tracking-wider text-slate-400 uppercase select-none px-1"
          >
            {label}
          </Label>
        )}
        <Textarea
          id={inputId}
          ref={ref}
          aria-invalid={Boolean(error) || undefined}
          className={cn(
            "min-h-24 w-full rounded-lg bg-brand-input dark:bg-brand-input border-brand-border text-white placeholder:text-slate-500 text-sm leading-relaxed focus-visible:ring-1 focus-visible:ring-brand-teal focus-visible:border-brand-teal transition-all shadow-inner px-4 py-3 select-text disabled:opacity-60",
            error && "border-rose-500 focus-visible:ring-rose-500 focus-visible:border-rose-500",
            className
          )}
          {...props}
        />
        {error ? (
          <p className="text-xs text-rose-400 font-medium px-1 mt-0.5">{error}</p>
        ) : helperText ? (
          <p className="text-xs text-slate-400 px-1 mt-0.5">{helperText}</p>
        ) : null}
      </div>
    );
  }
);

TextAreaInput.displayName = "TextAreaInput";
