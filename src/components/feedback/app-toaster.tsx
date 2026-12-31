"use client";

import * as React from "react";
import {
  Toast,
  ToastClose,
  ToastContent,
  ToastDescription,
  ToastPortal,
  ToastProvider,
  ToastTitle,
  ToastViewport,
  toast,
  useToastManager,
} from "@/components/ui/toast";
import { CircleCheck, OctagonX } from "lucide-react";

/** Toast host that sits above the bottom navigation, sticky action bars and open dialogs. */
export function AppToaster({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider toastManager={toast} timeout={3000}>
      {children}
      <ToastPortal>
        <ToastViewport className="z-[60] bottom-[calc(6.5rem+env(safe-area-inset-bottom,0px))]">
          <AppToastList />
        </ToastViewport>
      </ToastPortal>
    </ToastProvider>
  );
}

function AppToastList() {
  const { toasts } = useToastManager();
  return toasts.map((item) => (
    <Toast key={item.id} toast={item} className="bg-brand-card border-brand-border text-white">
      <ToastContent>
        {item.type === "error" ? (
          <OctagonX className="size-4 shrink-0 text-rose-400" aria-hidden="true" />
        ) : (
          <CircleCheck className="size-4 shrink-0 text-emerald-400" aria-hidden="true" />
        )}
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <ToastTitle />
          <ToastDescription />
        </div>
        <ToastClose />
      </ToastContent>
    </Toast>
  ));
}

export function showToast(title: string, type: "success" | "error" = "success") {
  toast.add({ title, type });
}
