"use client";

import * as React from "react";
import Image from "next/image";
import { useTranslations } from "next-intl";
import { Check, Copy } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ChatBubbleAIProps {
  message: string;
  timestamp?: string;
  className?: string;
}

export const ChatBubbleAI: React.FC<ChatBubbleAIProps> = ({
  message,
  timestamp,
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
        <div className="bg-brand-card border border-brand-border text-slate-100 rounded-lg rounded-tl-[4px] rtl:rounded-tl-[20px] rtl:rounded-tr-[4px] px-4 py-3 shadow-md text-sm sm:text-base leading-relaxed break-words">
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
        </div>
      </div>
    </div>
  );
};
