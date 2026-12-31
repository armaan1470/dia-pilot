import { AlertCircle } from "lucide-react";

/** Error box for a whole form, e.g. a failed sign-in. Field errors go under their input. */
export function FormError({ children }: { children: React.ReactNode }) {
  return (
    <div
      role="alert"
      className="p-3 rounded-lg bg-rose-500/15 border border-rose-500/30 text-rose-300 text-xs flex items-start gap-2 leading-relaxed"
    >
      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
      <span>{children}</span>
    </div>
  );
}
