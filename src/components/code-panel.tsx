import * as React from "react";
import type { CopyIconHandle } from "lucide-animated";
import { CopyIcon } from "lucide-animated";
import { Check } from "lucide-react";
import { useReducedMotion } from "framer-motion";
import { useTranslation } from "react-i18next";
import { toast } from "sonner";
import { cn, copyToClipboard } from "@/lib/utils";

export interface CodeFormat {
  id: string;
  label: string;
  code: string;
  note?: string;
}

interface CodePanelProps {
  title: string;
  formats: CodeFormat[];
  defaultFormat?: string;
}

export function CodePanel({ title, formats, defaultFormat }: CodePanelProps) {
  const { t } = useTranslation();
  const [formatId, setFormatId] = React.useState(
    defaultFormat ?? formats[0]?.id ?? "",
  );
  const [justCopied, setJustCopied] = React.useState(false);
  const copyIconRef = React.useRef<CopyIconHandle>(null);
  const timeoutRef = React.useRef<number | null>(null);
  const shouldReduceMotion = useReducedMotion();

  const activeFormat =
    formats.find((format) => format.id === formatId) ?? formats[0];

  React.useEffect(
    () => () => {
      if (timeoutRef.current) {
        window.clearTimeout(timeoutRef.current);
      }
    },
    [],
  );

  if (!activeFormat) {
    return null;
  }

  const copyCode = async () => {
    const copied = await copyToClipboard(activeFormat.code);
    if (!copied) {
      toast.error(t("common.copyFailed"));
      return;
    }

    setJustCopied(true);
    toast.success(t("common.codeCopied"));
    if (timeoutRef.current) {
      window.clearTimeout(timeoutRef.current);
    }
    timeoutRef.current = window.setTimeout(() => setJustCopied(false), 2000);
  };

  return (
    <section
      aria-label={title}
      className="overflow-hidden rounded-2xl border border-[#3a2a35] bg-[#211820] text-[#f4ede7] shadow-card"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] px-3 py-2.5 sm:px-4">
        <div className="flex min-w-0 items-center gap-3">
          <h2 className="hidden text-[11px] font-medium tracking-tight text-white/70 sm:block">
            {title}
          </h2>
          <div
            role="group"
            aria-label={title}
            className="inline-flex h-8 items-center gap-0.5 rounded-md bg-white/[0.045] p-0.5"
          >
            {formats.map((format) => (
              <button
                key={format.id}
                type="button"
                aria-pressed={activeFormat.id === format.id}
                onClick={() => setFormatId(format.id)}
                className={cn(
                  "h-7 rounded px-2.5 text-[10px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50",
                  activeFormat.id === format.id
                    ? "bg-white/10 font-medium text-white"
                    : "text-white/60 hover:text-white/90",
                )}
              >
                {format.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="button"
          onClick={() => void copyCode()}
          onMouseEnter={() => {
            if (!shouldReduceMotion) copyIconRef.current?.startAnimation();
          }}
          onMouseLeave={() => copyIconRef.current?.stopAnimation()}
          onFocus={() => {
            if (!shouldReduceMotion) copyIconRef.current?.startAnimation();
          }}
          onBlur={() => copyIconRef.current?.stopAnimation()}
          className="inline-flex h-8 items-center gap-1.5 rounded-md border border-white/[0.12] px-2.5 text-[10px] font-medium text-white/80 transition-colors hover:border-white/20 hover:bg-white/[0.07] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 focus-visible:ring-offset-2 focus-visible:ring-offset-[#211820]"
        >
          {justCopied ? (
            <Check className="size-3.5" aria-hidden="true" />
          ) : (
            <CopyIcon
              ref={copyIconRef}
              size={14}
              aria-hidden="true"
              animateOnHover={!shouldReduceMotion}
            />
          )}
          {justCopied ? t("common.copied") : t("common.copy")}
        </button>
      </div>

      <pre
        tabIndex={0}
        aria-label={t("common.codeLabel", { format: activeFormat.label })}
        className="max-h-[390px] overflow-auto px-4 py-4 font-mono text-[11.5px] leading-[1.8] text-[#e8dce7] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-white/40 sm:px-5 sm:text-[12px]"
      >
        <code>{activeFormat.code}</code>
      </pre>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/[0.08] px-4 py-2.5 font-mono text-[9px] uppercase tracking-wider text-white/65">
        <span>{activeFormat.label}</span>
        <span>{activeFormat.note ?? activeFormat.id}</span>
      </div>
    </section>
  );
}
