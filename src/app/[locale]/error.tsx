"use client";

import * as React from "react";
import { ErrorState } from "@/components/feedback/error-state";

interface LocaleErrorProps {
  error: Error & { digest?: string };
  retry: () => void;
}

/** Shown when any screen crashes while rendering. */
export default function LocaleError({ error, retry }: LocaleErrorProps) {
  React.useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="flex flex-col flex-1 min-h-[100dvh] bg-brand-dark text-white">
      <ErrorState onRetry={() => retry()} />
    </div>
  );
}
