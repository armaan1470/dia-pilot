"use client";

import * as React from "react";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

export interface OtpInputProps {
  value: string;
  onChange: (value: string) => void;
  onBlur?: () => void;
  name?: string;
  length: number;
  label: string;
  error?: string;
  autoFocus?: boolean;
  disabled?: boolean;
}

/** Arabic keyboards type ٠-٩ or ۰-۹; the server expects 0-9. Anything else is dropped. */
const toDigits = (text: string) =>
  text
    .replace(/[٠-٩]/g, (digit) => String(digit.charCodeAt(0) - 0x0660))
    .replace(/[۰-۹]/g, (digit) => String(digit.charCodeAt(0) - 0x06f0))
    .replace(/\D/g, "");

export const OtpInput = React.forwardRef<HTMLInputElement, OtpInputProps>(
  ({ value, onChange, length, label, error, ...props }, ref) => {
    const id = React.useId();
    const errorId = `${id}-error`;

    return (
      <div className="w-full flex flex-col gap-1.5">
        <Label
          htmlFor={id}
          className="text-xs font-semibold tracking-wider text-slate-400 uppercase select-none px-1"
        >
          {label}
        </Label>
        {/* Codes read left to right in Arabic too. */}
        <div dir="ltr">
          <InputOTP
            {...props}
            id={id}
            ref={ref}
            maxLength={length}
            value={value}
            onChange={(next) => onChange(toDigits(next))}
            pasteTransformer={toDigits}
            inputMode="numeric"
            aria-invalid={Boolean(error)}
            aria-describedby={error ? errorId : undefined}
          >
            <InputOTPGroup className="w-full gap-2">
              {Array.from({ length }, (_, index) => (
                <InputOTPSlot
                  key={index}
                  index={index}
                  className={cn(
                    "h-12 sm:h-13 flex-1 rounded-lg first:rounded-lg last:rounded-lg border bg-brand-input dark:bg-brand-input border-brand-border text-white text-lg font-bold shadow-inner data-[active=true]:border-brand-teal data-[active=true]:ring-1 data-[active=true]:ring-brand-teal",
                    error && "border-rose-500",
                  )}
                />
              ))}
            </InputOTPGroup>
          </InputOTP>
        </div>
        {error && (
          <p id={errorId} className="text-xs text-rose-400 font-medium px-1 mt-0.5">
            {error}
          </p>
        )}
      </div>
    );
  },
);

OtpInput.displayName = "OtpInput";
