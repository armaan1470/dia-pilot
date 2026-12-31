import * as React from "react";
import { cn } from "@/lib/utils";
import { ListPanel } from "./list-panel";

// Placeholders with the same outline as the content they stand for.

export const Bone: React.FC<{ className?: string }> = ({ className }) => (
  <span
    aria-hidden
    className={cn("block rounded-md bg-brand-card-hover animate-pulse motion-reduce:animate-none", className)}
  />
);

const TITLE_WIDTHS = ["w-3/5", "w-4/5", "w-1/2", "w-2/3"];

export const RowsSkeleton: React.FC<{ rows?: number; lead?: "icon" | "avatar"; lines?: 2 | 3 }> = ({
  rows = 6,
  lead,
  lines = 2,
}) => (
  <ListPanel>
    {Array.from({ length: rows }, (_, index) => (
      <li key={index} className="flex items-center gap-3 px-4 py-3 min-h-16">
        {lead === "icon" && <Bone className="w-9 h-9 flex-shrink-0" />}
        {lead === "avatar" && <Bone className="w-10 h-10 rounded-full flex-shrink-0" />}
        <span className="flex-1 min-w-0 space-y-2">
          <Bone className={cn("h-3.5", TITLE_WIDTHS[index % TITLE_WIDTHS.length])} />
          {lines === 3 && <Bone className="h-3 w-3/5" />}
          <Bone className="h-3 w-2/5" />
        </span>
      </li>
    ))}
  </ListPanel>
);

export const QueueSkeleton: React.FC = () => (
  <div className="rounded-xl bg-brand-card border border-brand-border p-1.5">
    <Bone className="h-5 w-1/2 mx-3 mt-3 mb-4" />
    <RowsSkeleton rows={3} lead="icon" />
  </div>
);

export const AnalyticsSkeleton: React.FC = () => (
  <div className="space-y-7">
    <div className="rounded-lg bg-brand-card border border-brand-border">
      <div className="grid grid-cols-2 gap-px bg-brand-border rounded-t-lg overflow-hidden border-b border-brand-border">
        {[0, 1, 2, 3].map((index) => (
          <div key={index} className="bg-brand-card p-4 space-y-2.5">
            <Bone className="h-3 w-2/3" />
            <Bone className="h-6 w-12" />
            <Bone className="h-3 w-1/2" />
          </div>
        ))}
      </div>
      <div className="p-4 space-y-3">
        <Bone className="h-3.5 w-2/5" />
        <Bone className="h-3 w-3/5" />
        <Bone className="h-32 w-full" />
      </div>
    </div>
    <div className="space-y-3">
      <Bone className="h-4 w-1/3" />
      <Bone className="h-13 w-full rounded-lg" />
      <BarsSkeleton />
    </div>
  </div>
);

const BarsSkeleton: React.FC = () => (
  <div className="rounded-lg bg-brand-card border border-brand-border p-4 space-y-4">
    {TITLE_WIDTHS.map((width) => (
      <div key={width} className="space-y-2">
        <Bone className="h-3.5 w-1/4" />
        <Bone className={cn("h-2", width)} />
      </div>
    ))}
  </div>
);

export const EditorSkeleton: React.FC = () => (
  <div className="space-y-4">
    <div className="space-y-2.5">
      <div className="flex justify-between">
        <Bone className="h-4 w-24" />
        <Bone className="h-4 w-20" />
      </div>
      <Bone className="h-3 w-1/2" />
    </div>
    <Bone className="h-12.5 w-full rounded-lg" />
    <div className="rounded-lg bg-brand-card border border-brand-border p-4 space-y-4">
      {["h-12", "h-12", "h-24", "h-40"].map((height, index) => (
        <div key={index} className="space-y-2">
          <Bone className="h-3 w-20" />
          <Bone className={cn("w-full rounded-lg", height)} />
        </div>
      ))}
    </div>
  </div>
);
