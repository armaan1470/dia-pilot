import * as React from "react";
import { cn } from "@/lib/utils";

export const StaffAvatar: React.FC<{ name: string; className?: string }> = ({ name, className }) => (
  <span
    aria-hidden
    className={cn(
      "w-10 h-10 rounded-full bg-brand-card-light border border-brand-border flex items-center justify-center text-sm font-bold text-white flex-shrink-0",
      className,
    )}
  >
    {name.trim().charAt(0).toUpperCase()}
  </span>
);
