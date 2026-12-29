"use client";

import * as React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Check, Copy, ThumbsDown, ThumbsUp } from "lucide-react";
import type { MessageRating } from "@/lib/api/chat";
import { cn } from "@/lib/utils";

export interface ChatBubbleAIProps {
  message: string;
  timestamp?: string;
  rating?: MessageRating | null;
  /** Shows the rating buttons. Called with null when the person clears their rating. */
  onRate?: (rating: MessageRating | null) => void;
  className?: string;
}

const RATINGS = [
  { value: "up", icon: ThumbsUp, activeClass: "text-emerald-400" },
  { value: "down", icon: ThumbsDown, activeClass: "text-rose-400" },
] as const;

export const ChatBubbleAI: React.FC<ChatBubbleAIProps> = ({
  message,
  timestamp,
  rating = null,
  onRate,
  className,
}) => {
  const t = useTranslations("chat");
  const [copied, setCopied] = React.useState(false);
  const resetTimer = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => {
    return () => {
      if (resetTimer.current) clearTimeout(resetTimer.current);
    };
  }, []);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
      if (resetTimer.current) clearTimeout(resetTimer.current);
      resetTimer.current = setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard can be blocked (e.g. insecure context); leave the button idle.
    }
  };

  return (
    <div
      className={cn(
        "flex items-start gap-2.5 w-full max-w-[90%] me-auto my-1.5",
        className
      )}
    >
      <div className="w-8 h-8 rounded-full bg-cyan-950/80 border border-cyan-700/50 p-1 flex-shrink-0 flex items-center justify-center overflow-hidden shadow-sm">
        <Image
          src="/mascots/Robo head.png"
          alt=""
          width={24}
          height={24}
          className="object-contain"
        />
      </div>

      <div className="flex flex-col items-start flex-1 min-w-0">
        <div className="bg-brand-card border border-brand-border text-slate-100 rounded-lg rounded-tl-[4px] rtl:rounded-tl-[20px] rtl:rounded-tr-[4px] px-4 py-3 shadow-md text-sm sm:text-base leading-relaxed break-words whitespace-pre-line">
          {message}
        </div>
        <div className="flex items-center gap-2 mt-1 px-1">
          {timestamp && (
            <span className="text-[10px] text-slate-500 font-medium">
              {timestamp}
            </span>
          )}
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? t("copied") : t("copy")}
            className="flex items-center gap-1 text-[10px] font-medium text-slate-500 hover:text-slate-300 transition-colors cursor-pointer active:scale-95"
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 text-emerald-400" />
                <span className="text-emerald-400">{t("copied")}</span>
              </>
            ) : (
              <>
                <Copy className="w-3 h-3" />
                <span>{t("copy")}</span>
              </>
            )}
          </button>
          {onRate &&
            RATINGS.map(({ value, icon: Icon, activeClass }) => {
              const isActive = rating === value;
              return (
                <button
                  key={value}
                  type="button"
                  aria-pressed={isActive}
                  aria-label={t(`rate.${value}`)}
                  title={t(`rate.${value}`)}
                  onClick={() => onRate(isActive ? null : value)}
                  className={cn(
                    "-my-1.5 p-1.5 transition-colors cursor-pointer active:scale-95",
                    isActive ? activeClass : "text-slate-500 hover:text-slate-300"
                  )}
                >
                  <Icon className={cn("w-3.5 h-3.5", isActive && "fill-current")} />
                </button>
              );
            })}
        </div>
      </div>
    </div>
  );
};
