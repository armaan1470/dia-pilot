import * as React from "react";
import type { LucideIcon } from "lucide-react";
import { Button } from "@/components/ui/button";

/** A labelled button in the header of a screen. */
export const HeaderButton: React.FC<{ label: string; icon?: LucideIcon; onClick: () => void }> = ({
  label,
  icon: Icon,
  onClick,
}) => (
  <Button
    type="button"
    onClick={onClick}
    className="h-11 rounded-full px-3 gap-1.5 text-xs font-semibold bg-brand-card hover:bg-brand-card-light text-white border border-brand-border cursor-pointer"
  >
    {Icon && <Icon aria-hidden className="w-4 h-4" />}
    {label}
  </Button>
);
